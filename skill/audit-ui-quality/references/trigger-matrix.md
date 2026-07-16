# Implicit trigger matrix

Use these examples only to maintain the Skill's metadata and invocation boundaries.

## Should invoke automatically

- “这个页面 AI 味太重，直接改好看一点。”
- “帮我审一下当前前端，列出问题并修到能上线。”
- “给这个落地页做 before/after 和质量门禁。”
- “页面不好看，用三轮方法打磨。”
- “上线前检查响应式、暗色、键盘和视觉细节。”
- “Review this UI and give me evidence, but do not change files.”
- “Make this web app feel intentional without breaking behavior.”
- “Add repeatable UI preflight checks to CI.”

## Should not invoke automatically

- “把这个按钮改成蓝色。”
- “修复 API 500 错误。”
- “给我生成一个 Logo 图片，不写代码。”
- “把这份 Word 文档排版好。”
- “解释一下 CSS Grid。”
- “只优化前端打包体积，不改 UI。”
- “生成原生 iOS 界面概念图，不需要实现。”

## Context-dependent

- “优化页面”：当目标涉及视觉质量、交互或响应式时调用；只涉及 SEO/性能时不调用。
- “重构前端”：当用户同时要求视觉、设计系统或体验提升时调用；纯架构重构不调用。
- “审查 PR”：只在审查范围包含 UI/UX、CSS、组件表现或浏览器行为时调用。
- “改文案”：只有当文案是整体 UI 批评/打磨的一部分时调用。

## Authorization boundary

“审查、诊断、列问题”默认只读。“改、优化、打磨、重设计、落地、修到能上线”授权在现有项目范围内实施并验证。任何部署、发布、全局安装或跨目录写入仍需要原请求提供相应授权。
