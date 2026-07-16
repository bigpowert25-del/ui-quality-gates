const rounds = {
  direction: {
    title: "页面没有立场，只有模板。",
    copy: "移除紫色渐变、居中大标题和三等分卡片，改成证据优先的非对称工作台。",
    action: "锁定单一钴蓝强调色与双栏叙事",
    proof: "4 项创意门禁通过"
  },
  standards: {
    title: "视觉成立，不代表可以交付。",
    copy: "补齐语义动作、表单标签、键盘焦点、对比度、响应式与减弱动效。",
    action: "把可访问性和设备适配写进静态规则",
    proof: "8 项规范门禁通过"
  },
  critique: {
    title: "最后一轮，只做删除与校准。",
    copy: "删掉滚动提示、假精确数字、装饰光效和文案口癖，并统一圆角逻辑。",
    action: "逐字复读文案并检查每个可见状态",
    proof: "5 项打磨门禁通过"
  }
};

const title = document.querySelector("#round-title");
const copy = document.querySelector("#round-copy");
const action = document.querySelector("#round-action");
const proof = document.querySelector("#round-proof");

document.querySelectorAll(".round-button").forEach((button) => {
  button.addEventListener("click", () => {
    const next = rounds[button.dataset.round];
    document.querySelectorAll(".round-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    title.textContent = next.title;
    copy.textContent = next.copy;
    action.textContent = next.action;
    proof.textContent = next.proof;
  });
});

const form = document.querySelector("#gate-form");
const target = document.querySelector("#target-path");
const message = document.querySelector("#gate-message");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = target.value.trim();

  if (!value) {
    message.dataset.state = "error";
    message.textContent = "请先输入页面路径。";
    target.focus();
    return;
  }

  if (!/^(before|after)\/?$/.test(value)) {
    message.dataset.state = "error";
    message.textContent = "路径无效，本演示只接受 before/ 或 after/。";
    return;
  }

  message.dataset.state = "loading";
  message.textContent = "正在检查静态规则…";

  window.setTimeout(() => {
    const isAfter = value.startsWith("after");
    message.dataset.state = isAfter ? "success" : "error";
    message.textContent = isAfter ? "通过：17 / 17，可以进入人工验收。" : "拦截：发现 16 项问题，请完成三轮改进。";
  }, 420);
});
