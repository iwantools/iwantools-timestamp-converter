# 时间戳转换工具 SDD

## 背景

本项目是 iwantools 第二个独立在线工具。它沿用 JSON Formatter 已验证的独立仓库与 Custom Element adapter 模式，官网只负责固定版本加载和页面编排。

## 决策

项目采用 Vite、Vue 3、TypeScript、Custom Element 和 Vitest。

- `core` 使用整数文本和 `BigInt` 识别单位、换算并验证浏览器 `Date` 范围。
- Vue 只存在于 Web adapter；Shadow DOM 隔离工具样式和生命周期。
- 不引入 Tailwind、Pinia、路由、服务端 API 或持久化状态。
- 自动识别把绝对值小于 `100000000000` 的整数视为秒，其余视为毫秒；歧义输入可以显式指定单位。
- 日期时间输入只支持浏览器本地时区和 UTC，不引入 IANA 时区数据库。

## 范围

```text
src/core/timestamp.ts
  Interface: convertTimestamp / convertDateTime / toDateTimeInputValue
  责任: 单位识别、日期校验、双向转换和结果归一化

src/web/TimestampConverterElement.ce.vue
  责任: 输入、单位/时区选择、结果展示、复制与可访问交互

src/web/register.ts
  责任: 幂等注册 <iw-timestamp-converter>
```

## 验收

- 核心边界由 Vitest 覆盖。
- `vue-tsc` 检查 TypeScript 与 Vue 模板。
- Vite library build 产生可嵌入官网的单一 ESM adapter。
- 官网通过固定 Release URL 与 SHA-256 下载 adapter，不加载浮动远程脚本。

## 验证

- 单元测试覆盖秒、毫秒、负值、UTC、非法日期和范围上限。
- 本地浏览器检查桌面/移动布局、复制和时区切换。
- 官网完成 typecheck、静态构建和生产路径 smoke test。

## 失败与恢复

- 空值、非整数或非法日期：清空旧结果并显示错误。
- 本地夏令时不存在的时间：通过组件往返校验拒绝。
- 剪贴板权限不可用：使用临时 textarea 回退。
- adapter 重复加载：注册函数检测已有 Custom Element。
