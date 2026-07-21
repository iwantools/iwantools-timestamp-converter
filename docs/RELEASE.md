# 时间戳转换工具发布

## 产物

`pnpm build` 生成 `dist/iw-timestamp-converter.js`。GitHub Release 上传同名文件，官网只加载固定 tag 的产物并校验 SHA-256。

## 发布检查

```bash
pnpm typecheck
pnpm test
pnpm build
shasum -a 256 dist/iw-timestamp-converter.js
```

## 官网接入

1. 在官网 `tool-assets.json` 记录固定版本、Release URL、公共路径与 SHA-256。
2. 构建脚本下载或复用已校验产物。
3. `/tools/timestamp-converter` 动态加载 adapter。
4. 官网 typecheck、build 和生产 smoke test 通过后才完成发布。

## 回滚

- 工具仓库：把 Release 与 tag 回退到上一个已验证版本。
- 官网：把 manifest 恢复为上一个 adapter 版本，或撤销时间戳工具入口并重新部署。
- 回滚后至少验证 `/tools/`、`/tools/timestamp-converter` 与 JSON Formatter 页面。
