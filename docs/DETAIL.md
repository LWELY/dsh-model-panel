# 设计细节

## 1. 它挂在哪儿

面板注册的是客户端 **View**，不是设置页、不是 iframe：

```text
conversation.view
  id:    model-admin
  order: 45
  label: 模型 / Models
```

和「对话」「统计」同一排，由 `@deepseek-ai/dsh-client-ui-conversation` 的标签栏渲染。切换 View 是会话内行为，不打开新窗口、不替换 app root。

## 2. Client 半边

`client.js` 是一个纯 JS Client 模块：

```js
window.__ModuleLoader__.load({
  id: '@fonlan/dsh-model-panel',
  factory(require) {
    const React = require('react')
    // ...
    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'model-admin',
          order: 45,
          label: () => '模型',
        }, ModelPanel))
      },
    }
  },
})
```

不需要 tsdown/tsc；React 由宿主模块表提供，不重复安装。

### 数据请求

所有请求都打到 model-router 的 admin API：

```text
POST /plugins/@fonlan/dsh-model-router/api/admin-status
POST /plugins/@fonlan/dsh-model-router/api/admin-save-model
POST /plugins/@fonlan/dsh-model-router/api/admin-save-key
POST /plugins/@fonlan/dsh-model-router/api/admin-add-model
POST /plugins/@fonlan/dsh-model-router/api/admin-remove-model
POST /plugins/@fonlan/dsh-model-router/api/admin-add-provider
POST /plugins/@fonlan/dsh-model-router/api/admin-remove-provider
```

Client 不直接读写配置；它只渲染状态、提交动作、刷新状态。

## 3. Host 半边

本仓库的 `index.js` 只有空 `apply()`，负责让 bundle 行存在、Client 模块被加载。真正的管理逻辑在 model-router 0.4.0 的 `lib/admin-api.js`：

- **供应商/模型**：`ctx.configEditor.edit()` 写 `@deepseek-ai/dsh-llm-pi-ai` 的 `providers`；
- **API Key**：`ctx.credentials.set/unset`，配置里只留 `apiKeyEnv` 引用；
- **温度**：写 model-router 的 `temperatures`，由 router 的 `agent/request` 监听注入；
- **前缀缓存 key**：写 model-router 的 `cacheKeys`；
- **状态**：合并 pi-ai 配置、credentials.describe、router config，返回给面板。

## 4. 前缀缓存怎么走

1. 面板勾选某模型的「前缀缓存」并保存；
2. Host 给该模型写 `compat.supportsLongCacheRetention: true`，给供应商写 `cacheRetention: long`；
3. 该模型的 key 写进 router 的 `cacheKeys`；
4. 请求发出时：
   - 走 `model-router`：router adapter 把 `sessionId` 设为该模型 key；
   - 直连 provider：router 的 fetch wrapper 读出站请求体，按 `body.model` 替换/添加 `prompt_cache_key`；
5. pi-ai/上游用这个 key 建/读前缀缓存；
6. 第一次没有缓存，第二次相同前缀命中，usage 出现 `cacheReadTokens` / `cached_tokens`。

> 为什么不用 `custom_extra_body`：DSH 的 `dsh-llm-pi-ai` 配置没有任意请求体透传字段，pi-ai 适配器只接受明确的选项。`cacheRetention` + `compat` + `prompt_cache_key` 是它原生支持的路径。

## 5. 安全边界

- 管理接口复用 model-router 的浏览器信任 fence：只接受 loopback Host 或 `trustedHosts`，拒绝 `sec-fetch-site: cross-site`，Origin 必须同源；
- Key 写入 credentials 后只返回 `configured`，`describe` 不返回明文；
- 配置里不出现密钥，只有 `apiKeyEnv` 引用。

## 6. 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| 面板提示 404 / `admin API not found` | model-router < 0.4.0 | 升级 router |
| 保存后没变化 | provider 已缓存旧配置 | 重载 provider 或重启 DSH |
| 第二次请求仍无缓存 | key 不同 / 前缀在 key 之前变了 / 上游不支持 | 检查 cache key；确保前缀一致；确认 6.2 已开 |
| 面板没有「模型」标签 | 页面没刷新 / 插件没加载 | `Ctrl+R`；确认 bundle 行 active |
| Key 状态一直未配置 | 引用名不匹配 / 凭据写入失败 | 看面板错误；确认 `apiKeyEnv` |

## 7. 限制

- 依赖 model-router 0.4.0+；
- 只管理 `llm-pi-ai` 路由；
- 不支持任意 `custom_extra_body`；
- cache key 按模型 id 记录，同一模型多供应商共用（后续可扩展 provider/model 维度）；
- 不做压缩：压缩是 DSH `compaction-basic` 或第三方压缩插件的职责；
- 第一次请求永远没有缓存。

## 8. 开发

无构建步骤。改 `client.js` 后刷新页面即可；Host 侧改动在 model-router 仓库。发布前检查：

```sh
node --check client.js
node --check index.js
```

安装本地目录：

```sh
dsh plugin --profile web add D:\dsh\publish\dsh-model-panel
```
