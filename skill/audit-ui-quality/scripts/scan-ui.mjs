#!/usr/bin/env node

import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const sourceExtensions = new Set([
  ".html", ".htm", ".css", ".scss", ".sass", ".less",
  ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte"
]);
const markupExtensions = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"]);
const styleExtensions = new Set([".css", ".scss", ".sass", ".less", ".vue", ".svelte"]);
const excludedDirectories = new Set([
  ".git", ".next", ".nuxt", ".svelte-kit", "node_modules", "dist", "build", "coverage", "artifacts"
]);

function parseArguments(argv) {
  const options = { target: null, json: false, strict: false, output: null };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--json") options.json = true;
    else if (value === "--strict") options.strict = true;
    else if (value === "--output") options.output = argv[++index];
    else if (!value.startsWith("-") && !options.target) options.target = value;
    else throw new Error(`Unknown argument: ${value}`);
  }
  if (!options.target) {
    throw new Error("Usage: scan-ui.mjs <frontend-root> [--strict] [--json] [--output <file>]");
  }
  return options;
}

async function collectFiles(target) {
  const targetStat = await stat(target);
  if (targetStat.isFile()) return [target];

  const files = [];
  async function walk(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".") && entry.isDirectory()) continue;
      if (entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(entryPath);
      else if (sourceExtensions.has(path.extname(entry.name).toLowerCase())) files.push(entryPath);
      if (files.length > 1000) throw new Error("Refusing to scan more than 1000 source files; narrow the target.");
    }
  }
  await walk(target);
  return files;
}

function lineFor(source, index) {
  return source.slice(0, index).split("\n").length;
}

function compactEvidence(value) {
  return value.replace(/\s+/g, " ").trim().slice(0, 180);
}

function firstMatch(records, regex, predicate = () => true) {
  for (const record of records) {
    if (!predicate(record)) continue;
    regex.lastIndex = 0;
    const match = regex.exec(record.source);
    if (match) {
      return {
        file: record.relative,
        line: lineFor(record.source, match.index),
        evidence: compactEvidence(match[0])
      };
    }
  }
  return null;
}

function addIssue(issues, id, severity, title, match, why) {
  if (!match) return;
  issues.push({ id, severity, title, ...match, why });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function luminance(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a, b) {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

async function scan(target) {
  const absoluteTarget = path.resolve(target);
  const filePaths = await collectFiles(absoluteTarget);
  const targetRoot = (await stat(absoluteTarget)).isDirectory() ? absoluteTarget : path.dirname(absoluteTarget);
  const records = [];

  for (const file of filePaths) {
    const info = await stat(file);
    if (info.size > 2_000_000) continue;
    records.push({
      file,
      relative: path.relative(targetRoot, file) || path.basename(file),
      extension: path.extname(file).toLowerCase(),
      source: await readFile(file, "utf8")
    });
  }

  const issues = [];
  const markup = (record) => markupExtensions.has(record.extension);
  const styles = (record) => styleExtensions.has(record.extension);

  addIssue(
    issues,
    "C01",
    "warning",
    "Generic AI marketing copy",
    firstMatch(records, /\b(?:Elevate|Seamless|Unleash|Next-Gen|Revolutionize)\b/i, markup),
    "Replace generic claims with concrete product behavior unless this is quoted source material."
  );

  const purple = firstMatch(records, /#(?:8b5cf6|7c3aed|6d28d9|a855f7)|\b(?:purple|violet)\b/i, styles);
  const glow = firstMatch(records, /box-shadow\s*:|drop-shadow\s*\(|filter\s*:/i, styles);
  if (purple && glow) {
    addIssue(issues, "C02", "warning", "Default purple glow pattern", purple, "Confirm this is intentional brand language, not an unexamined AI default.");
  }

  const centeredHero = firstMatch(records, /\.hero[\s\S]{0,1000}text-align\s*:\s*center/i, styles);
  const equalThree = firstMatch(records, /grid-template-columns\s*:\s*repeat\(3\s*,\s*(?:minmax\([^)]*\)|1fr)\)/i, styles);
  if (centeredHero && equalThree) {
    addIssue(issues, "C03", "warning", "Centered Hero plus equal three-card grid", centeredHero, "Recheck hierarchy and composition; keep only when the art direction explicitly calls for it.");
  }

  addIssue(
    issues,
    "S01",
    "error",
    "Generic element used as an action",
    firstMatch(records, /<(?:div|span)\b[^>]*(?:onClick\s*=|onclick\s*=|class=["'][^"']*(?:button|btn)[^"']*["'])[^>]*>/i, markup),
    "Use a semantic button or link so keyboard and assistive technology can identify the action."
  );

  for (const record of records.filter(markup)) {
    const inputs = [...record.source.matchAll(/<input\b([^>]*)>/gi)];
    for (const input of inputs) {
      const attributes = input[1];
      if (/type=["'](?:hidden|button|submit|reset|checkbox|radio)["']/i.test(attributes)) continue;
      const aria = /aria-label(?:ledby)?=["'][^"']+["']/i.test(attributes);
      const id = attributes.match(/\bid=["']([^"']+)["']/i)?.[1];
      const label = id && new RegExp(`<label\\b[^>]*for=["']${escapeRegExp(id)}["']`, "i").test(record.source);
      if (!aria && !label) {
        addIssue(
          issues,
          "S02",
          "error",
          "Input is missing a programmatic label",
          { file: record.relative, line: lineFor(record.source, input.index), evidence: compactEvidence(input[0]) },
          "Add a label/for pair or an appropriate ARIA label. Placeholder text is not a label."
        );
      }
    }
  }

  const hasInteractiveMarkup = records.some((record) => markup(record) && /<(?:a|button|input|select|textarea)\b/i.test(record.source));
  if (hasInteractiveMarkup && !records.some((record) => styles(record) && /:focus-visible\b/i.test(record.source))) {
    addIssue(issues, "S03", "error", "No visible keyboard focus rule", { file: null, line: null, evidence: ":focus-visible not found" }, "Define a clear focus-visible style or document the design-system implementation.");
  }

  const hasMotion = records.some((record) => styles(record) && /@keyframes\b|\banimation\s*:/i.test(record.source));
  const hasReducedMotion = records.some((record) => styles(record) && /prefers-reduced-motion\s*:\s*reduce/i.test(record.source));
  if (hasMotion && !hasReducedMotion) {
    addIssue(issues, "S04", "error", "Motion has no reduced-motion fallback", { file: null, line: null, evidence: "animation found without prefers-reduced-motion" }, "Disable or simplify non-essential motion for users who request reduced motion.");
  }

  addIssue(
    issues,
    "S05",
    "warning",
    "Unstable 100vh full-height rule",
    firstMatch(records, /(^|[;{\s])height\s*:\s*100vh\b/im, styles),
    "Use dynamic viewport units or avoid fixed full height on mobile browsers."
  );

  const complexGrid = records.some((record) => styles(record) && /grid-template-columns\s*:\s*repeat\([34]/i.test(record.source));
  const hasMediaQuery = records.some((record) => styles(record) && /@media\s*\(max-width\s*:/i.test(record.source));
  if (complexGrid && !hasMediaQuery) {
    addIssue(issues, "S06", "error", "Multi-column layout has no narrow-screen rule", { file: null, line: null, evidence: "3/4-column grid without max-width media query" }, "Add an explicit mobile collapse for high-variance grids.");
  }

  addIssue(
    issues,
    "P01",
    "warning",
    "Long dash appears in visible markup",
    firstMatch(records, /[—–]/, markup),
    "Review whether punctuation is replacing sentence logic. Preserve it when editorial voice requires it."
  );

  addIssue(
    issues,
    "P02",
    "warning",
    "Decorative scroll instruction",
    firstMatch(records, /Scroll\s+to|滚动(?:探索|查看|继续)/i, markup),
    "Remove normal scroll instructions unless the interaction is genuinely non-standard."
  );

  addIssue(
    issues,
    "P03",
    "warning",
    "Potentially unsupported precise metric",
    firstMatch(records, /99\.99%|\b\d+(?:\.\d+)?x\b/i, markup),
    "Verify the source or label the value as sample data."
  );

  addIssue(
    issues,
    "P05",
    "warning",
    "Unbounded CSS transition",
    firstMatch(records, /transition\s*:\s*all\b/i, styles),
    "Declare the exact properties that transition."
  );

  const styleSource = records.filter(styles).map((record) => record.source).join("\n");
  const radiusValues = new Set([...styleSource.matchAll(/border-radius\s*:\s*(\d+(?:\.\d+)?px)/gi)].map((match) => match[1]));
  if (radiusValues.size >= 4 && !/--[\w-]*radius\s*:/i.test(styleSource)) {
    addIssue(issues, "P04", "warning", "Scattered radius values", { file: null, line: null, evidence: [...radiusValues].join(", ") }, "Document a small radius system and apply semantic tokens.");
  }

  for (const record of records.filter((item) => item.extension === ".html" || item.extension === ".htm")) {
    const missing = [];
    if (!/<html\b[^>]*lang=["'][^"']+["']/i.test(record.source)) missing.push("lang");
    if (!/<meta\b[^>]*name=["']viewport["']/i.test(record.source)) missing.push("viewport");
    if (!/<title>[^<]+<\/title>/i.test(record.source)) missing.push("title");
    const h1Count = (record.source.match(/<h1\b/gi) ?? []).length;
    if (h1Count !== 1) missing.push(`h1-count:${h1Count}`);
    if (missing.length) {
      addIssue(issues, "S08", "warning", "Document metadata or heading baseline is incomplete", { file: record.relative, line: 1, evidence: missing.join(", ") }, "Provide language, viewport, title, and one page-level H1 for standalone HTML pages.");
    }
  }

  const accent = styleSource.match(/--accent\s*:\s*(#[0-9a-f]{6})/i)?.[1];
  const accentInk = styleSource.match(/--accent-ink\s*:\s*(#[0-9a-f]{6})/i)?.[1];
  if (accent && accentInk) {
    const ratio = contrastRatio(accent, accentInk);
    if (ratio < 4.5) {
      addIssue(issues, "S07", "error", "Accent control contrast is below WCAG AA", { file: null, line: null, evidence: `${accentInk} on ${accent} = ${ratio.toFixed(2)}:1` }, "Raise contrast to at least 4.5:1 for normal-size control text.");
    }
  }

  const errors = issues.filter((issue) => issue.severity === "error").length;
  const warnings = issues.filter((issue) => issue.severity === "warning").length;
  return {
    status: errors === 0 ? "pass" : "fail",
    created_at: new Date().toISOString(),
    source: absoluteTarget,
    failure_reason: errors ? `${errors} error gate(s) failed` : null,
    summary: { files: records.length, errors, warnings },
    issues
  };
}

function textReport(result) {
  const lines = [
    "UI QUALITY SCAN",
    `target: ${result.source}`,
    `files: ${result.summary.files}  errors: ${result.summary.errors}  warnings: ${result.summary.warnings}`,
    ""
  ];
  for (const issue of result.issues) {
    const location = issue.file ? `${issue.file}:${issue.line ?? "?"}` : "project";
    lines.push(`${issue.severity.toUpperCase()} ${issue.id} ${issue.title}`);
    lines.push(`  ${location}  ${issue.evidence}`);
    lines.push(`  ${issue.why}`);
  }
  if (!result.issues.length) lines.push("PASS no static gate issues found");
  return `${lines.join("\n")}\n`;
}

try {
  const options = parseArguments(process.argv.slice(2));
  const result = await scan(options.target);
  const output = options.json ? `${JSON.stringify(result, null, 2)}\n` : textReport(result);
  if (options.output) await writeFile(path.resolve(options.output), output);
  process.stdout.write(output);
  process.exitCode = result.summary.errors > 0 || (options.strict && result.summary.warnings > 0) ? 1 : 0;
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 2;
}
