# UI Quality Gates｜界面质量门禁

一个前端与门禁均无 npm 依赖的可运行 MVP：先展示故意失败的常见 AI 味页面，再用“创意方向、规范检查、批评打磨”三轮完成 after，并以 17 条静态门禁和 8 条人工验收项留下证据。截图命令复用本机已安装的 Python Playwright。

> **English summary:** Reproducible UI quality gates with before/after evidence and a reusable Codex Skill.

> 来源与边界：三轮方法受[抖音视频 7662366605573164326](https://www.douyin.com/video/7662366605573164326)启发，并结合 WCAG 与通用 Web 平台规则独立实现。仓库未复制视频素材或已安装的第三方 Skill；详见 [ATTRIBUTION.md](./ATTRIBUTION.md)。

## 快速运行

要求 Node.js 20 或更高版本。

```bash
npm run check
npm start
```

浏览器打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

- `/`：质量门禁实验台，可并排查看两版与全部检查证据
- `/before/`：故意失败的 AI 模板页
- `/after/`：完成三轮改进的可交互页面

## 验证命令

```bash
# 生成 artifacts/gate-results.json 与 gate-results.txt
npm run check

# 断言 after 零失败，并启动临时服务检查 4 条关键路由
npm run verify

# 输出人工验收步骤；加 -- --json 可输出结构化清单
npm run qa:manual

# 使用本机 Python Playwright 保存桌面、移动端与深色截图
npm run capture
```

## 本次运行与验证结果

- `npm run check`：before `1/17`，故意失败 16 项；after `17/17`，失败 0 项。
- `npm run verify`：通过。首页、before、after 与 JSON 结果 4 条路由均返回有效内容。
- Chromium 交互：三轮切换通过；表单空值、错误、拦截、通过四种状态通过；实验台复跑后显示“17 条证据已复核”。
- 390px 移动端：页面横向溢出为 0，导航隐藏，Hero 与轮次控制转为单列。
- 深色模式：已生成并目视检查 `artifacts/dark-after.png`。
- 减弱动效：模拟 Reduce Motion 后动画与过渡时长均降至 `1e-05s`。
- 纯键盘完整 Tab 顺序：语义结构与焦点样式已通过静态/DOM 检查；浏览器控制层无法可靠推进合成 Tab，保留为实机人工复核项，详见 `artifacts/manual-qa-results.md`。

## 可复用 Skill

已在 [skill/audit-ui-quality](./skill/audit-ui-quality/SKILL.md) 整理为独立 Skill，包含：

- 三轮工作流与“只审查 / 直接改进 / 建门禁”授权分流；
- 中文、英文自然语言触发词与误触发边界；
- `policy.allow_implicit_invocation: true` 自动调用开关；
- 无 npm 依赖的 `scripts/scan-ui.mjs` 通用静态扫描器；
- 分层门禁目录、浏览器人工验收矩阵与触发测试矩阵。

Skill 包已通过官方 `quick_validate.py`。通用扫描器对本项目 before 检出 `5 errors + 9 warnings`，对 after 检出 `0 errors + 0 warnings`。

仓库内 Skill 已通过结构校验和 after 严格扫描。是否安装到个人 Skill 目录由使用者自行决定；项目不会修改全局 Codex 配置。

## 已实现的三轮

1. 创意方向：把“开发者质量审查工具”定义为证据优先的编辑式工作台；变化度 7、动效 4、信息密度 6。移除 AI 紫色、居中大标题、三等分卡片和空泛文案。
2. 规范检查：以 Node 脚本检查语义动作、表单标签、键盘焦点、减弱动效、稳定视口、响应式回退、按钮对比度和文档元数据。
3. 批评打磨：扫描长破折号、滚动提示、假精确数字、圆角系统与高成本动效，逐项删除或统一。

完整问题、证据和修改映射见 [PROBLEMS.md](./PROBLEMS.md)。

## 自动门禁如何工作

`scripts/check-ui.mjs` 读取两版的 HTML/CSS/JS，使用同一组规则评估，再把结果写入 `artifacts/`。这使 before 的失败和 after 的通过都可复跑，而不是手工填写分数。

门禁编号：

- `C01-C04`：创意方向
- `S01-S08`：规范检查
- `P01-P05`：批评打磨

`npm run verify` 的准入条件是：

- after 的 17 条静态门禁全部通过
- before 至少保留 12 条可检测失败，证明规则能抓到反例
- 首页、before、after、JSON 结果路由都能由本地服务正常返回

## 人工验收

运行 `npm run qa:manual`，按 M01-M08 在真实浏览器中检查桌面首屏、移动端回退、键盘路径、减弱动效、明暗模式、三轮交互、表单状态以及问题可追溯性。

静态脚本不会假装能判断所有审美问题。机器负责重复事实，人工负责视觉节奏和使用感受。

## 文件结构

```text
09-ui-quality-gates/
├── index.html / lab.css / lab.js   # 门禁实验台
├── before/                         # 故意失败版本
├── after/                          # 三轮改进版本
├── scripts/
│   ├── check-ui.mjs                # 17 条静态门禁
│   ├── verify.mjs                  # 准入断言与 HTTP 烟测
│   ├── manual-qa.mjs               # 人工验收脚本
│   ├── capture.py                  # 桌面/移动/深色截图脚本
│   └── serve.mjs                   # 零依赖本地服务
├── artifacts/                      # 检查结果与截图证据
└── PROBLEMS.md                     # 问题、证据、修复映射
```

## 方法来源

研究文档第 9 节将 UI 质量提升拆为三层：创意方向、规范验收、设计批评与打磨。本实现结合当前可用设计 Skill 的反模板规则与本地可重复检查，没有重复安装同类 Skill，也没有把 Skill 介绍直接复制成方案。

来源：[抖音视频 7662366605573164326](https://www.douyin.com/video/7662366605573164326)。

## 许可证

项目页面、门禁脚本和仓库内 Skill 采用 [MIT License](./LICENSE)。before 页面是故意保留的失败样例，仅用于验证门禁能否识别问题。
