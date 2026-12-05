# dsh-model-panel

**在 DSH 对话区直接管模型。** 对话区顶部多一个 **「模型」** 标签，和「对话 / 统计」并排：不用打开设置面板，就能管理供应商、模型、API Key、上下文窗口、最大输出、温度，以及每个模型的前缀缓存 key。

> **一键安装**：下载 [Latest Release](https://github.com/LWELY/dsh-model-panel/releases/latest) 的 zip 并解压；DSH → 插件 → 添加本地插件 → 选 `dsh-model-suite` → 刷新页面。

> **前置**：本插件是 [`@fonlan/dsh-model-router`](https://github.com/fonlan/dsh-model-router) 的配套 UI，需要 **model-router >= 0.4.0**（admin API 在 router 里）。router 太旧时面板会提示升级，不会静默失败。

- DSH 版本：`>= 0.2.2-rc.3`（在 `0.2.2-rc.3` 上验证）
- 插件类型：Web Client 插件（无独立服务端页面）
- License：MIT

---

## 功能

| 功能 | 说明 |
|---|---|
| 供应商卡片 | 显示名、路由 id、协议、端点、Key 状态 |
| API Key | 写入 / 删除；**只写不读**，面板永不回显已保存的 Key |
| 模型行 | 上下文窗口、最大输出、温度，逐行保存 |
| 前缀缓存 | 勾选后按模型写 `cacheRetention` / `compat`，并生成独立 cache key |
| cache key | 每个模型一个 key，可手动覆盖；留空自动生成 |
| 打标 | 6.2 系显示「需 cache key」；6.1 系显示「缓存已验证」 |
| 增删 | 添加/删除模型、添加/删除供应商 |
| 保存提示 | 明确提示下一次请求生效；未生效时重载 provider 或重启 DSH |

界面示意：

```text
对话 | 统计 | 模型
────────────────────────────────────────────
模型管理                    [刷新]   默认：your-provider/your-model
┌──────────────────────────────────────────┐
│ Your Gateway   your-provider   openai-completions │
│ https://gateway.example/v1   Key 已配置 │
│ [ 输入新的 API Key ] [保存 Key] [删除供应商] │
│ 模型       上下文窗口  最大输出  温度  前缀缓存 │
│ your-model  1050000  默认   未设  ☑ 需 cache key │
│ ...                                      │
└──────────────────────────────────────────┘
```

---

## 安装

### 1. 先装/升级 model-router

```sh
dsh plugin --profile web add @fonlan/dsh-model-router@0.4.0
```

或者从本地目录安装：

```sh
dsh plugin --profile web add D:\path\to\dsh-model-router
```

### 2. 安装本插件

```sh
dsh plugin --profile web add @fonlan/dsh-model-panel@0.1.0
```

本地开发时可以直接指向本目录：

```sh
dsh plugin --profile web add D:\dsh\publish\dsh-model-panel
```

或者从 GitHub 克隆后本地安装：

```sh
git clone https://github.com/LWELY/dsh-model-panel
dsh plugin --profile web add ./dsh-model-panel
```

### 3. 刷新页面

安装完成后按 `Ctrl+R` 刷新 DSH 页面；对话区标签栏应出现 **「模型」**。

如果面板报：

```text
model-router admin API not found — upgrade @fonlan/dsh-model-router to 0.4.0+
```

说明 router 还是旧版，先升级 router。

---

## 怎么用

1. 点对话区顶部的 **「模型」**；
2. 在供应商卡片里填 API Key，点「保存 Key」；
3. 模型行改上下文窗口 / 最大输出 / 温度，点「保存」；
4. 需要前缀缓存时勾选「前缀缓存」，cache key 留空即自动生成，或填自己的 key；
5. 保存后**下一次请求生效**；如果没变化，重载 provider 或重启 DSH。

### 前缀缓存

- 模型勾选「前缀缓存」后，会写：
  - 该模型的 `compat.supportsLongCacheRetention: true`
  - 该供应商的 `cacheRetention: long`
  - 该模型的 cache key（`cacheKeys`）
- 对 OpenAI 兼容网关，pi-ai 会在请求体里带 `prompt_cache_key`；
- **第一次请求没有缓存是正常的**——它负责建立缓存；同样的前缀第二次请求才会命中，usage 里出现 `cacheReadTokens` / `cached_tokens`；
- 不同模型不要共用一个 key；本面板按模型生成，默认会带供应商 id；
- 6.2 系（例如 GPT-6.2 系列）在 DSH 这套里需要显式 key；6.1 系通常自动缓存，面板标「缓存已验证」。

> **关于 `custom_extra_body`**：DSH 的 pi-ai 适配器不支持任意请求体透传，所以本插件不提供“任意 JSON body”输入；这里用的是 DSH 原生等价路径：`cacheRetention` + `compat.supportsLongCacheRetention` + `prompt_cache_key`。只解决缓存，不改变 api_base、密钥或模型名。

---

## 架构

```text
DSH Web Client
  └─ conversation.view (id=model-admin, order=45)
       └─ ModelPanel (React, plain JS, window.__ModuleLoader__)
            │  fetch POST /plugins/@fonlan/dsh-model-router/api/admin-*
            ▼
DSH Host (model-router 0.4.0)
  ├─ admin-api.js
  │    ├─ configEditor  → llm-pi-ai providers/models
  │    ├─ credentials   → API keys（write-only）
  │    └─ service       → cacheKeys / temperatures
  └─ fetch wrapper      → 注入 prompt_cache_key（直连 provider 也生效）
```

- 本仓库的 `index.js` 是空 Host 半边（只挂载 bundle 行）；
- 所有管理逻辑在 model-router 的 `admin-api.js`；
- Client 半边只负责渲染与调用 API，不做配置读写；
- 不需要构建（纯 JS + `window.__ModuleLoader__`）。

---

## 配置

本插件**没有自己的 Config**。相关配置在 model-router / `llm-pi-ai`：

```yaml
- id: llm-pi-ai
  config:
    providers:
      acme:
        cacheRetention: long
        models:
          - id: your-model
            compat:
              supportsLongCacheRetention: true

- id: model-router
  config:
    cacheKeys:
      your-model: acme-your-model
```

---

## 安全

- API Key 通过 DSH credentials seam 写入，**只写不读**；工具/接口结果只返回引用名和是否已配置；
- 管理接口限制 loopback/同源浏览器请求（与 model-router 的 admin API 相同的 fence）；
- 面板不把密钥写入 `cordis.patch.yml`；
- 如果你在聊天里贴过 Key，它已经在会话日志里，建议轮换一次。

---

## 限制

- **强依赖 model-router 0.4.0+**；单独装本插件不能工作；
- 只管理 `llm-pi-ai` 路由；`deepseek-account` 登录态模型不在此列；
- 不支持任意 `custom_extra_body`（见上）；
- cache key 目前按模型 id 记录；同一个模型 id 同时挂在多个供应商下会共用，需要严格按 `provider/model` 拆分时要等 router 侧扩展；
- 直连 provider 与 `model-router` 的 key 路径不同；以实际请求为准；
- 不做上下文压缩；压缩请用 DSH 自带 `compaction-basic` 或其它压缩插件；
- 安装后需要刷新页面；第一次请求永远没有缓存。

---

## 验证

1. 打开「模型」，确认能看到供应商和模型；
2. 改一个模型的上下文窗口，保存后刷新确认写回；
3. 打开某模型的前缀缓存，保存；确认该模型显示 key；
4. 选该模型，发两次相同长前缀（≥1024 token）；第二次 usage 应出现 `cached_tokens` / `cacheReadTokens > 0`；
5. 若面板提示 404，先升级 model-router。

---

## 开发

- `client.js`：纯 JS Client 模块，`window.__ModuleLoader__.load({ id, factory(require) { ... } })`，向 `conversation.view` 注册 `model-admin`；
- `index.js`：空 Host 半边；
- `cordis.patch.yml`：插入 `model-panel` 行；
- `locale/`：中英文 meta；
- 无构建步骤；改完 client.js 刷新页面即可；
- 本地安装：`dsh plugin --profile web add D:\dsh\publish\dsh-model-panel`；
- 依赖的 admin API 在 model-router 仓库的 `lib/admin-api.js`。

---

## License

MIT © 2026 fonlan
