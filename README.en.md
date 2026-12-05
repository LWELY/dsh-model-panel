# dsh-model-panel

A **Models** view tab inside the DeepSeek Harness conversation area. Manage providers, models, API keys, context window, max output, temperature and per-model prefix-cache keys without opening the Settings panel.

> **Requires** [`@fonlan/dsh-model-router`](https://github.com/fonlan/dsh-model-router) **>= 0.4.0** (the admin API lives in the router). With an older router the panel shows a clear “upgrade the router” error instead of failing silently.

- Tested on DSH `0.2.2-rc.3`
- Web Client plugin (no standalone server page)
- MIT license

## Features

- Provider cards: display name, route id, protocol, endpoint, key status.
- API keys: write-only; the panel never echoes a stored key.
- Model rows: context window, max output, temperature, save per row.
- Prefix cache: toggle per model; writes `cacheRetention: long`, `compat.supportsLongCacheRetention` and a per-model cache key.
- Cache key: auto-generated per model, or override it; leave empty for auto.
- Tags: “需 cache key” for GPT-6.2 family, “缓存已验证” for GPT-6.1 family.
- Add/remove models and providers.
- Save hint: changes apply on the next request; reload the provider or restart DSH if they do not.

## Install

1. Install/update the router:

```sh
dsh plugin --profile web add @fonlan/dsh-model-router@0.4.0
```

2. Install this panel:

```sh
dsh plugin --profile web add @fonlan/dsh-model-panel@0.1.0
```

3. Refresh the DSH page (`Ctrl+R`). A **模型 / Models** tab appears next to Chat and Stats.

If the panel reports `model-router admin API not found`, the router is older than 0.4.0.

## Prefix caching

The panel writes the native DSH/pi-ai cache configuration:

- provider `cacheRetention: long`
- model `compat.supportsLongCacheRetention: true`
- per-model `cacheKeys` (the router/fetch layer sends `prompt_cache_key`)

The **first request builds the cache**; the second request with the same prefix hits it and reports `cacheReadTokens` / `cached_tokens`. Different models must not share a key; the panel generates a key containing the provider id.

DSH's pi-ai adapter has no arbitrary `custom_extra_body` passthrough; this plugin intentionally uses the native cache-key path instead of inventing a body field.

## Architecture

```text
DSH Web Client
  └─ conversation.view (id=model-admin, order=45)
       └─ ModelPanel (plain JS React module)
            │ POST /plugins/@fonlan/dsh-model-router/api/admin-*
            ▼
DSH Host (model-router 0.4.0)
  ├─ admin-api.js (configEditor / credentials / cacheKeys)
  └─ fetch wrapper (prompt_cache_key for direct provider calls)
```

`index.js` is an empty Host half; all management logic is in the router. No build step.

## Security

- API keys go through DSH's credentials seam; write-only, never returned.
- Admin routes are fenced to loopback / same-origin browser requests.
- No key is written into `cordis.patch.yml`.

## Limitations

- Requires model-router >= 0.4.0; the panel alone does not work.
- Only `llm-pi-ai` routes; DeepSeek account-login models are not managed.
- No arbitrary `custom_extra_body`; only the native prefix-cache key.
- Cache keys are keyed by model id; a model served by multiple providers shares one key until router-side per-provider keys are added.
- No context compaction; use DSH's `compaction-basic` or another compaction plugin.
- Refresh the page after installation; the first request never has cache.

## License

MIT © 2026 fonlan
