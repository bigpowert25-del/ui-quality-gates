const checks = [
  {
    id: "M01",
    title: "桌面首屏",
    setup: "1440 x 900，打开 /after/",
    expected: "标题不超过两行，主动作和三轮控制台均在首屏可见。"
  },
  {
    id: "M02",
    title: "移动端回退",
    setup: "390 x 844，打开 /after/ 并滚动到底部",
    expected: "无横向滚动，双栏全部转为单栏，按钮文字不换行。"
  },
  {
    id: "M03",
    title: "纯键盘路径",
    setup: "刷新 /after/ 后只使用 Tab、Shift+Tab、Enter",
    expected: "焦点顺序与视觉顺序一致，所有链接、轮次按钮与表单可操作。"
  },
  {
    id: "M04",
    title: "减弱动效",
    setup: "系统开启 Reduce Motion 后刷新 /after/",
    expected: "首屏入场变为近乎即时，交互反馈仍清晰。"
  },
  {
    id: "M05",
    title: "明暗模式",
    setup: "分别以浅色、深色系统偏好打开 /after/",
    expected: "层级、边界、正文和主按钮在两种模式下都清晰。"
  },
  {
    id: "M06",
    title: "三轮交互",
    setup: "依次点击创意方向、规范检查、批评打磨",
    expected: "标题、动作、证据同步更新，aria-pressed 仅有一个 true。"
  },
  {
    id: "M07",
    title: "表单完整状态",
    setup: "依次提交空值、other/、before/、after/",
    expected: "依次出现空值错误、路径错误、拦截结果、通过结果。"
  },
  {
    id: "M08",
    title: "问题与修复可追溯",
    setup: "在首页并排查看 before 与 after，再核对门禁列表",
    expected: "每个失败项都能在 after 找到明确修复，不依赖主观描述。"
  }
];

if (process.argv.includes("--json")) {
  process.stdout.write(`${JSON.stringify(checks, null, 2)}\n`);
} else {
  process.stdout.write("人工验收脚本\n\n");
  process.stdout.write("准备：npm start，然后打开 http://127.0.0.1:4173\n\n");
  for (const check of checks) {
    process.stdout.write(`[ ] ${check.id} ${check.title}\n`);
    process.stdout.write(`    操作：${check.setup}\n`);
    process.stdout.write(`    通过：${check.expected}\n\n`);
  }
  process.stdout.write("建议把结果记录到 artifacts/manual-qa-results.md。\n");
}
