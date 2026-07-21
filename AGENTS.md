# iwantools-timestamp-converter

## 项目身份

- 名称: iwantools-timestamp-converter
- 公司项目登记册: `../../company/PROJECTS.md`
- Operating Board: `https://github.com/iwantools/iwantools/issues/26`

项目生命周期状态和阶段以公司项目登记册为准，不在本文件复制。

## 首次必读

- `README.md`
- `docs/PRD.md`
- `docs/SDD.md`
- `../../standards/AI-CODING.md`

## 模块边界

- `src/core/` 只处理时间戳与日期时间；不得依赖 Vue、DOM 或官网。
- `src/web/` 是浏览器 adapter，负责 `<iw-timestamp-converter>` Custom Element。
- 官网集成只能依赖构建后的 Web adapter，不得复制 core 或工具样式。

## 标准

- 前端实现: `../../skills/iwantools-frontend-development/`
- 工程改动: `../../standards/ENGINEERING.md`
- Git 与发布: `../../standards/GIT.md`、`../../standards/RELEASE.md`
- 文档: `../../standards/DOCS.md`

## 本地规则

- 首版保持纯本地处理；不接 API、数据库、账号、云端保存或分析脚本。
- 时间戳解析先使用整数文本和 `BigInt` 做范围判断，避免未验证输入直接丢失精度。
- 官网只固定加载带 SHA-256 校验的 Release 产物。
