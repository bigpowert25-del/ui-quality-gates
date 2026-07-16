# 来源、借鉴与第三方说明

最后核验：2026-07-16。

## 方法来源

| 来源 | 借鉴内容 | 仓库中是否包含来源内容 |
|---|---|---|
| [抖音视频 7662366605573164326](https://www.douyin.com/video/7662366605573164326) | 将 UI 改进拆成创意方向、规范检查和批评打磨三轮的方法 | 否。仓库没有复制视频画面、音频、字幕、示例页面、品牌资产或作者未公开源码 |
| [WCAG 2.2：Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | 普通文本 4.5:1 对比度门槛 | 仅使用公开标准中的判定阈值；没有复制 W3C 工具源码 |
| [MDN：prefers-reduced-motion](https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion) | 减弱动态效果的 Web 平台行为 | 仅检查通用 CSS 特性 |
| [Playwright for Python](https://playwright.dev/python/) | 可选的本地截图自动化 | Playwright 不随仓库打包；仅在使用者已安装时由 `scripts/capture.py` 调用 |

## 本仓库原创实现

- before 故意失败页面、after 改进页面和实验台；
- 17 条本地静态门禁、路由烟测、人工验收矩阵和证据产物；
- 颜色对比度计算、语义元素、焦点、视口、移动端、动效和文案规则；
- `skill/audit-ui-quality` 的工作流、触发边界、参考目录和扫描器。

门禁规则结合通用 Web 标准和本地研究重新组织。仓库没有复制本机已安装的其他设计 Skill 包、介绍文案或扫描器源码。

## 图片与品牌边界

- `artifacts/*.png` 是本仓库页面在本地浏览器中生成的验收截图；
- 不包含抖音视频帧、第三方页面截图或商业品牌资产；
- “Codex Skill”说明兼容的技能包形态，本项目不是 OpenAI 官方项目，也不表示 OpenAI、抖音或视频创作者的背书。
