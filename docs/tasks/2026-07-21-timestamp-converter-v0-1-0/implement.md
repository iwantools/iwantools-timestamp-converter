# 时间戳转换工具 v0.1.0 闭环交付

## 背景

iwantools 已发布 JSON Formatter，并在官网工具箱中把“时间戳转换”列为第二个计划工具。本任务沿用独立项目与固定 Release adapter 模式，完成从建项到生产可用的闭环。

## 决策

- 独立仓库 `iwantools/iwantools-timestamp-converter`，本地路径为项目根目录。
- 使用 Vue 3、TypeScript、Vite、Custom Element 和 Vitest，与第一个工具保持一致。
- core 不依赖 Vue/DOM；官网只加载已发布、带 SHA-256 的 adapter。
- 首版只支持浏览器本地时区与 UTC，不引入第三方时区数据库。

## 执行计划

- [x] 创建 Operating Board issue、项目目录、登记卡和任务包。
- [x] 编写 PRD、SDD、发布说明与首版核心/UI 实现。
- [x] 完成项目验证并修复发现的问题。
- [ ] 创建远端仓库，完成 v0.1.0 commit、tag、push 和 Release。
- [ ] 在官网接入固定 adapter，完成官网验证、提交、push 和部署。
- [ ] 完成生产 smoke test、任务证据与 Board/issue 收尾。

## 验证计划

- 项目：`pnpm typecheck`、`pnpm test`、`pnpm build`。
- 浏览器：桌面/移动布局、双向转换、单位/时区切换、复制与非法输入。
- 官网：typecheck、build、关键现有 E2E 与 `/tools/timestamp-converter` 生产 smoke test。
- 发布：tag、Release asset SHA-256、官网 manifest 和实时 Board/issue 状态。

## 检查点

2026-07-21：核心实现完成。自审修复负毫秒向秒取整和公元 1–99 年构造边界；8 项测试、typecheck、build、桌面与 390px 移动浏览器检查通过。issue #26 为 Building。

## 回退点

- 工具尚未接入官网前，可直接停止发布，保留独立仓库草案。
- 官网接入后可撤销 manifest、页面和工具入口并重新部署；JSON Formatter 不受影响。

## 下一步

创建 GitHub 仓库，提交、tag、push 并发布 v0.1.0 adapter。
