# Changelog

## 0.1.0 — 2026-12-05

首个可发布版本。

- 新增对话区 **「模型」** View（`conversation.view`，id `model-admin`，order 45）。
- 供应商卡片：显示名、路由 id、协议、端点、Key 状态。
- 模型行编辑：上下文窗口、最大输出、温度，逐行保存。
- API Key：只写凭据存储，永不回显。
- 前缀缓存：每模型开关 + 独立 cache key；写 `cacheRetention: long` 与 `compat.supportsLongCacheRetention`。
- 打标：GPT-6.2 系「需 cache key」、GPT-6.1 系「缓存已验证」。
- 添加/删除模型、添加/删除供应商。
- 保存后提示「下一次请求生效；未生效请重载 provider 或重启 DSH」。
- 依赖 `@fonlan/dsh-model-router >= 0.4.0`；旧版 router 会提示升级。
