# iwantools-timestamp-converter

一个可嵌入官网、只在浏览器本地运行的时间戳转换工具。

首版支持 Unix 时间戳秒/毫秒与日期时间双向转换，展示本地时间和 UTC，并提供自动识别、当前时间与复制操作。

## 开发

```bash
pnpm install
pnpm dev
```

## 验证

```bash
pnpm typecheck
pnpm test
pnpm build
```

## 结构

```text
src/core/  时间转换逻辑：不依赖 Vue 或浏览器 DOM
src/web/   Web adapter：注册 <iw-timestamp-converter> Custom Element
src/demo/  本地预览页
tests/     core 单元测试
```

`pnpm build` 生成可被官网按需导入的 ESM 包。详细定义见 [docs/PRD.md](docs/PRD.md)、[docs/SDD.md](docs/SDD.md) 和 [docs/RELEASE.md](docs/RELEASE.md)。
