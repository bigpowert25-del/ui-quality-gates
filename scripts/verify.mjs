import { access } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runGate } from "./check-ui.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "index.html",
  "lab.css",
  "lab.js",
  "before/index.html",
  "after/index.html",
  "PROBLEMS.md",
  "README.md",
  "scripts/manual-qa.mjs"
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForServer(url) {
  let lastError;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw lastError;
}

for (const file of required) {
  await access(path.join(root, file));
}

const results = await runGate({ write: true, quiet: true });
assert(results.targets.after.failed === 0, `after 仍有 ${results.targets.after.failed} 项失败`);
assert(results.targets.before.failed >= 12, "before 的故意反例不足，无法证明门禁有效");

const port = 43127;
const server = spawn(process.execPath, ["scripts/serve.mjs", "--port", String(port)], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"]
});

try {
  const base = `http://127.0.0.1:${port}`;
  await waitForServer(`${base}/`);
  for (const route of ["/", "/before/", "/after/", "/artifacts/gate-results.json"]) {
    const response = await fetch(`${base}${route}`);
    assert(response.ok, `${route} 返回 HTTP ${response.status}`);
    assert((await response.text()).length > 100, `${route} 响应内容异常`);
  }
} finally {
  server.kill("SIGTERM");
}

process.stdout.write(`VERIFY PASS\n`);
process.stdout.write(`before ${results.targets.before.passed}/${results.summary.total}, expected failure sample\n`);
process.stdout.write(`after  ${results.targets.after.passed}/${results.summary.total}, production gate passed\n`);
process.stdout.write(`routes /, /before/, /after/, /artifacts/gate-results.json reachable\n`);
