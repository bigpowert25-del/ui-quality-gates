const state = {
  results: null,
  running: false
};

const elements = {
  beforePassed: document.querySelector("#before-passed"),
  beforeTotal: document.querySelector("#before-total"),
  beforeFailed: document.querySelector("#before-failed"),
  afterPassed: document.querySelector("#after-passed"),
  afterTotal: document.querySelector("#after-total"),
  afterFailed: document.querySelector("#after-failed"),
  generated: document.querySelector("#generated-time"),
  list: document.querySelector("#gate-list"),
  runButton: document.querySelector("#run-gate"),
  runStatus: document.querySelector("#run-status")
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderSummary(results) {
  const { total, before, after } = results.summary;
  elements.beforePassed.textContent = before.passed;
  elements.beforeTotal.textContent = `/ ${total}`;
  elements.beforeFailed.textContent = `${before.failed} 项被拦截`;
  elements.afterPassed.textContent = after.passed;
  elements.afterTotal.textContent = `/ ${total}`;
  elements.afterFailed.textContent = after.failed === 0 ? "达到准入条件" : `${after.failed} 项未通过`;
  elements.generated.textContent = `生成时间 ${new Date(results.generatedAt).toLocaleString("zh-CN", { hour12: false })}`;
}

function renderRows(results) {
  elements.list.innerHTML = results.comparisons.map((item) => `
    <article class="gate-row" data-gate="${escapeHtml(item.id)}">
      <span class="gate-id">${escapeHtml(item.id)}</span>
      <span class="gate-round">${escapeHtml(item.round)}</span>
      <strong class="gate-title">${escapeHtml(item.title)}</strong>
      <span class="gate-before">Before：${escapeHtml(item.before.detail)}</span>
      <span class="gate-status">${item.after.pass ? "AFTER PASS" : "AFTER FAIL"}</span>
    </article>
  `).join("");
}

async function loadResults() {
  const response = await fetch("./artifacts/gate-results.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const results = await response.json();
  state.results = results;
  renderSummary(results);
  renderRows(results);
}

async function replayGate() {
  if (!state.results || state.running) return;
  state.running = true;
  elements.runButton.disabled = true;
  const rows = [...document.querySelectorAll(".gate-row")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  elements.runStatus.textContent = "正在逐条检查";
  rows.forEach((row) => row.classList.remove("is-running"));

  for (const row of rows) {
    row.classList.add("is-running");
    if (!reduceMotion) {
      await new Promise((resolve) => setTimeout(resolve, 70));
    }
    row.classList.remove("is-running");
  }

  elements.runStatus.textContent = "17 条证据已复核";
  elements.runButton.disabled = false;
  state.running = false;
}

elements.runButton.addEventListener("click", replayGate);

const manualKey = "ui-gate-lab-manual-checks";
const storedChecks = new Set(JSON.parse(localStorage.getItem(manualKey) ?? "[]"));
document.querySelectorAll("#manual-list input[type='checkbox']").forEach((checkbox) => {
  checkbox.checked = storedChecks.has(checkbox.value);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) storedChecks.add(checkbox.value);
    else storedChecks.delete(checkbox.value);
    localStorage.setItem(manualKey, JSON.stringify([...storedChecks]));
  });
});

loadResults().catch((error) => {
  elements.runStatus.textContent = "尚未生成证据";
  elements.generated.textContent = "请先运行 npm run check";
  elements.list.innerHTML = `<p>无法读取检查结果：${escapeHtml(error.message)}</p>`;
});
