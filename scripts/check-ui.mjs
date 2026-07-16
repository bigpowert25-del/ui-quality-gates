import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const targetFiles = {
  before: {
    html: "before/index.html",
    css: "before/styles.css",
    js: null
  },
  after: {
    html: "after/index.html",
    css: "after/styles.css",
    js: "after/app.js"
  }
};

function visibleText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getHexToken(css, token) {
  const match = css.match(new RegExp(`${token}\\s*:\\s*(#[0-9a-f]{6})`, "i"));
  return match?.[1] ?? null;
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function relativeLuminance(hex) {
  const values = hexToRgb(hex).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

function contrastRatio(foreground, background) {
  const light = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const dark = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (light + 0.05) / (dark + 0.05);
}

function formLabelResult(html) {
  const inputs = [...html.matchAll(/<input\b([^>]*)>/gi)]
    .map((match) => match[1])
    .filter((attributes) => !/type=["'](?:hidden|submit|button)["']/i.test(attributes));

  if (inputs.length === 0) {
    return { pass: true, detail: "页面没有需要标签的文本输入。" };
  }

  const missing = inputs.filter((attributes) => {
    const id = attributes.match(/\bid=["']([^"']+)["']/i)?.[1];
    return !id || !new RegExp(`<label\\b[^>]*for=["']${id}["']`, "i").test(html);
  });

  return missing.length === 0
    ? { pass: true, detail: `${inputs.length} 个输入都有显式 label。` }
    : { pass: false, detail: `${missing.length} 个输入缺少显式 label 或可关联 id。` };
}

function keyframeSafety(css) {
  if (/transition\s*:\s*all\b/i.test(css)) {
    return { pass: false, detail: "发现 transition: all，变化范围不可控。" };
  }

  const segments = css.split(/@keyframes\s+/i).slice(1);
  const unsafe = segments.some((segment) => {
    const block = segment.split(/@media\b/i)[0];
    return /\b(?:top|left|right|bottom|width|height|box-shadow)\s*:/i.test(block);
  });

  return unsafe
    ? { pass: false, detail: "关键帧修改了布局或阴影属性，不只使用 transform/opacity。" }
    : { pass: true, detail: "动效只修改 transform/opacity，过渡属性逐项声明。" };
}

const rules = [
  {
    id: "C01",
    round: "创意方向",
    title: "文案具体，不使用 AI 营销口癖",
    evaluate: ({ visible }) => {
      const match = visible.match(/\b(?:Elevate|Seamless|Unleash|Next-Gen|Revolutionize)\b/i);
      return match
        ? { pass: false, detail: `发现空泛词“${match[0]}”。` }
        : { pass: true, detail: "没有命中 5 类高频 AI 营销口癖。" };
    }
  },
  {
    id: "C02",
    round: "创意方向",
    title: "配色有意图，不默认紫色发光",
    evaluate: ({ css }) => {
      const match = css.match(/#(?:8b5cf6|7c3aed|6d28d9|a855f7)|\b(?:purple|violet)\b/i);
      return match
        ? { pass: false, detail: `命中默认紫色/发光色值 ${match[0]}。` }
        : { pass: true, detail: "未使用默认 AI 紫色族。" };
    }
  },
  {
    id: "C03",
    round: "创意方向",
    title: "构图避开居中 Hero 加三等分卡片",
    evaluate: ({ css }) => {
      const centered = /\.hero[\s\S]{0,900}text-align\s*:\s*center/i.test(css);
      const equalThree = /grid-template-columns\s*:\s*repeat\(3\s*,\s*1fr\)/i.test(css);
      return centered && equalThree
        ? { pass: false, detail: "同时出现居中 Hero 与三等分卡片模板。" }
        : { pass: true, detail: "核心构图没有落入居中 Hero 加三等分卡片模板。" };
    }
  },
  {
    id: "C04",
    round: "创意方向",
    title: "强调色由语义令牌统一管理",
    evaluate: ({ css }) => {
      const hasAccent = /--accent\s*:\s*#[0-9a-f]{6}/i.test(css);
      const hasInk = /--accent-ink\s*:\s*#[0-9a-f]{6}/i.test(css);
      return hasAccent && hasInk
        ? { pass: true, detail: "强调色与其前景色均由语义令牌管理。" }
        : { pass: false, detail: "缺少 --accent 或 --accent-ink 语义令牌。" };
    }
  },
  {
    id: "S01",
    round: "规范检查",
    title: "可点击动作使用语义元素",
    evaluate: ({ html }) => {
      const fake = /<(?:div|span)\b[^>]*class=["'][^"']*(?:button|btn)[^"']*["'][^>]*>/i.test(html);
      return fake
        ? { pass: false, detail: "发现用 div/span 模拟的按钮。" }
        : { pass: true, detail: "动作使用 button 或 a，可被键盘与辅助技术识别。" };
    }
  },
  {
    id: "S02",
    round: "规范检查",
    title: "表单输入具有显式标签",
    evaluate: ({ html }) => formLabelResult(html)
  },
  {
    id: "S03",
    round: "规范检查",
    title: "键盘焦点清晰可见",
    evaluate: ({ css }) => /:focus-visible\b/i.test(css)
      ? { pass: true, detail: "定义了 :focus-visible 样式。" }
      : { pass: false, detail: "未定义 :focus-visible 样式。" }
  },
  {
    id: "S04",
    round: "规范检查",
    title: "动效尊重减弱动效偏好",
    evaluate: ({ css }) => /prefers-reduced-motion\s*:\s*reduce/i.test(css)
      ? { pass: true, detail: "存在 prefers-reduced-motion 降级。" }
      : { pass: false, detail: "存在动效，但没有减弱动效降级。" }
  },
  {
    id: "S05",
    round: "规范检查",
    title: "全高区域使用稳定视口单位",
    evaluate: ({ css }) => {
      const unstable = /(^|[;{\s])height\s*:\s*100vh\b/im.test(css);
      const stable = /100dvh\b/i.test(css);
      return !unstable && stable
        ? { pass: true, detail: "使用 100dvh，未使用不稳定的 100vh。" }
        : { pass: false, detail: "应以 100dvh 替换 100vh，并避免固定全高。" };
    }
  },
  {
    id: "S06",
    round: "规范检查",
    title: "高变化布局具有移动端回退",
    evaluate: ({ css }) => /@media\s*\(max-width\s*:\s*(?:6\d\d|7\d\d|8\d\d|900)px\)/i.test(css)
      ? { pass: true, detail: "存在明确的窄屏单列/收缩规则。" }
      : { pass: false, detail: "没有发现明确的移动端布局回退。" }
  },
  {
    id: "S07",
    round: "规范检查",
    title: "主按钮对比度达到 WCAG AA",
    evaluate: ({ css }) => {
      const foreground = getHexToken(css, "--accent-ink");
      const background = getHexToken(css, "--accent");
      if (!foreground || !background) {
        return { pass: false, detail: "无法从语义令牌计算按钮对比度。" };
      }
      const ratio = contrastRatio(foreground, background);
      return ratio >= 4.5
        ? { pass: true, detail: `主按钮对比度 ${ratio.toFixed(2)}:1。` }
        : { pass: false, detail: `主按钮对比度仅 ${ratio.toFixed(2)}:1。` };
    }
  },
  {
    id: "S08",
    round: "规范检查",
    title: "文档基础元数据完整",
    evaluate: ({ html }) => {
      const pass = /<html\s+lang=["']zh-CN["']/i.test(html)
        && /<meta\s+name=["']viewport["']/i.test(html)
        && /<title>[^<]+<\/title>/i.test(html);
      return pass
        ? { pass: true, detail: "包含 lang、viewport 与可读 title。" }
        : { pass: false, detail: "lang、viewport 或 title 不完整。" };
    }
  },
  {
    id: "P01",
    round: "批评打磨",
    title: "可见文案不使用长破折号",
    evaluate: ({ visible }) => /[—–]/.test(visible)
      ? { pass: false, detail: "可见文案包含长破折号或短破折号。" }
      : { pass: true, detail: "可见文案没有长破折号或短破折号。" }
  },
  {
    id: "P02",
    round: "批评打磨",
    title: "不提示用户如何滚动",
    evaluate: ({ visible }) => /Scroll\s+to|滚动(?:探索|查看|继续)/i.test(visible)
      ? { pass: false, detail: "发现多余的滚动提示。" }
      : { pass: true, detail: "没有装饰性滚动提示。" }
  },
  {
    id: "P03",
    round: "批评打磨",
    title: "不使用无来源的假精确数字",
    evaluate: ({ visible }) => /99\.99%|\b\d+(?:\.\d+)?x\b/i.test(visible)
      ? { pass: false, detail: "发现无来源的营销精确数字。" }
      : { pass: true, detail: "没有无来源的营销精确数字。" }
  },
  {
    id: "P04",
    round: "批评打磨",
    title: "圆角系统有一致规则",
    evaluate: ({ css }) => {
      const panel = /--radius-panel\s*:\s*\d+px/i.test(css);
      const control = /--radius-control\s*:\s*\d+px/i.test(css);
      const applied = /border-radius\s*:\s*var\(--radius-(?:panel|control)\)/i.test(css);
      return panel && control && applied
        ? { pass: true, detail: "面板与控件使用两级文档化圆角令牌。" }
        : { pass: false, detail: "圆角值散落，缺少面板/控件的统一令牌。" };
    }
  },
  {
    id: "P05",
    round: "批评打磨",
    title: "动效只修改合成友好属性",
    evaluate: ({ css }) => keyframeSafety(css)
  }
];

async function loadTarget(name) {
  const files = targetFiles[name];
  const [html, css, js] = await Promise.all([
    readFile(path.join(root, files.html), "utf8"),
    readFile(path.join(root, files.css), "utf8"),
    files.js ? readFile(path.join(root, files.js), "utf8") : Promise.resolve("")
  ]);
  return {
    name,
    html,
    css,
    js,
    source: `${html}\n${css}\n${js}`,
    visible: visibleText(html)
  };
}

function evaluateTarget(context) {
  const checks = rules.map((rule) => ({
    id: rule.id,
    round: rule.round,
    title: rule.title,
    ...rule.evaluate(context)
  }));
  const passed = checks.filter((check) => check.pass).length;
  return {
    file: targetFiles[context.name].html,
    passed,
    failed: checks.length - passed,
    total: checks.length,
    checks
  };
}

function textReport(results) {
  const lines = [
    "UI QUALITY GATE",
    `before  ${results.targets.before.passed}/${results.summary.total}  failed ${results.targets.before.failed}`,
    `after   ${results.targets.after.passed}/${results.summary.total}  failed ${results.targets.after.failed}`,
    ""
  ];

  for (const check of results.comparisons) {
    lines.push(`${check.id} ${check.round} ${check.title}`);
    lines.push(`  before ${check.before.pass ? "PASS" : "FAIL"} ${check.before.detail}`);
    lines.push(`  after  ${check.after.pass ? "PASS" : "FAIL"} ${check.after.detail}`);
  }
  return `${lines.join("\n")}\n`;
}

export async function runGate({ write = true, quiet = false } = {}) {
  const [beforeContext, afterContext] = await Promise.all([loadTarget("before"), loadTarget("after")]);
  const before = evaluateTarget(beforeContext);
  const after = evaluateTarget(afterContext);
  const comparisons = rules.map((rule, index) => ({
    id: rule.id,
    round: rule.round,
    title: rule.title,
    before: before.checks[index],
    after: after.checks[index]
  }));
  const results = {
    generatedAt: new Date().toISOString(),
    method: ["创意方向", "规范检查", "批评打磨"],
    summary: {
      total: rules.length,
      before: { passed: before.passed, failed: before.failed },
      after: { passed: after.passed, failed: after.failed }
    },
    targets: { before, after },
    comparisons
  };

  if (write) {
    const artifacts = path.join(root, "artifacts");
    await mkdir(artifacts, { recursive: true });
    await Promise.all([
      writeFile(path.join(artifacts, "gate-results.json"), `${JSON.stringify(results, null, 2)}\n`),
      writeFile(path.join(artifacts, "gate-results.txt"), textReport(results))
    ]);
  }

  if (!quiet) {
    process.stdout.write(textReport(results));
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runGate();
}
