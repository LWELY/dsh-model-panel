window.__ModuleLoader__.load({
  id: '@fonlan/dsh-model-panel',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const API_BASE = '/plugins/@fonlan/dsh-model-router/api'
    const PRIMARY = 'var(--dsw-alias-label-primary)'
    const SECONDARY = 'var(--dsw-alias-label-secondary)'
    const BORDER = 'var(--dsw-alias-border-l1)'
    const LAYER1 = 'var(--dsw-alias-bg-layer-1)'
    const LAYER2 = 'var(--dsw-alias-bg-layer-2)'
    const BRAND = 'var(--dsw-alias-brand-primary)'
    const SUCCESS = 'var(--dsw-alias-state-success-primary)'
    const WARN = 'var(--dsw-alias-state-warn-primary)'
    const ERROR = 'var(--dsw-alias-state-error-primary)'

    const styles = {
      root: {
        height: '100%',
        minHeight: '100%',
        overflowY: 'auto',
        boxSizing: 'border-box',
        padding: '20px 28px 180px',
        color: PRIMARY,
        background: 'var(--dsw-alias-bg-base)',
      },
      inner: { maxWidth: '1080px', margin: '0 auto' },
      header: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' },
      title: { margin: 0, fontSize: '17px', fontWeight: 600 },
      muted: { color: SECONDARY, fontSize: '12px' },
      tag: {
        display: 'inline-block',
        padding: '0 6px',
        borderRadius: '999px',
        border: `1px solid ${BORDER}`,
        color: WARN,
        fontSize: '10px',
        lineHeight: '16px',
        whiteSpace: 'nowrap',
      },
      tagOk: {
        display: 'inline-block',
        padding: '0 6px',
        borderRadius: '999px',
        border: `1px solid ${BORDER}`,
        color: SUCCESS,
        fontSize: '10px',
        lineHeight: '16px',
        whiteSpace: 'nowrap',
      },
      card: {
        border: `1px solid ${BORDER}`,
        borderRadius: '10px',
        background: LAYER1,
        padding: '14px 16px',
        marginBottom: '14px',
      },
      row: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
      input: {
        background: LAYER2,
        color: PRIMARY,
        border: `1px solid ${BORDER}`,
        borderRadius: '6px',
        padding: '6px 8px',
        fontSize: '12px',
        lineHeight: '18px',
        minWidth: 0,
        outline: 'none',
      },
      inputSmall: { width: '96px' },
      button: {
        background: LAYER2,
        color: BRAND,
        border: `1px solid ${BORDER}`,
        borderRadius: '6px',
        padding: '6px 12px',
        fontSize: '12px',
        lineHeight: '18px',
        cursor: 'pointer',
      },
      subtle: {
        background: LAYER2,
        color: PRIMARY,
        border: `1px solid ${BORDER}`,
        borderRadius: '6px',
        padding: '6px 12px',
        fontSize: '12px',
        lineHeight: '18px',
        cursor: 'pointer',
      },
      danger: {
        background: 'transparent',
        color: ERROR,
        border: `1px solid ${BORDER}`,
        borderRadius: '6px',
        padding: '6px 10px',
        fontSize: '12px',
        lineHeight: '18px',
        cursor: 'pointer',
      },
      table: { width: '100%', borderCollapse: 'collapse', fontSize: '12px' },
      th: {
        textAlign: 'left',
        color: SECONDARY,
        fontWeight: 500,
        padding: '8px 6px',
        borderBottom: `1px solid ${BORDER}`,
        whiteSpace: 'nowrap',
      },
      td: { padding: '8px 6px', borderBottom: `1px solid ${BORDER}`, verticalAlign: 'middle' },
      error: {
        color: ERROR,
        border: `1px solid ${BORDER}`,
        background: LAYER1,
        borderRadius: '8px',
        padding: '10px 12px',
        marginBottom: '12px',
        fontSize: '12px',
        whiteSpace: 'pre-wrap',
      },
      formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '8px',
        marginTop: '10px',
      },
      formField: { display: 'flex', flexDirection: 'column', gap: '4px' },
      formLabel: { color: SECONDARY, fontSize: '11px' },
    }

    async function call(method, payload) {
      let response
      try {
        response = await fetch(`${API_BASE}/${method}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload ?? {}),
        })
      } catch (error) {
        throw new Error(`网络错误：${error instanceof Error ? error.message : String(error)}`)
      }
      if (response.status === 404) {
        throw new Error('model-router admin API not found — upgrade @fonlan/dsh-model-router to 0.4.0+')
      }
      const parsed = await response.json().catch(() => null)
      if (!response.ok || parsed === null || parsed.ok !== true) {
        throw new Error(parsed?.error?.message ?? `HTTP ${response.status}`)
      }
      return parsed.value
    }

    function numberOrNull(raw) {
      if (raw === '' || raw === null || raw === '') return null
      const n = Number(raw)
      if (!Number.isFinite(n)) throw new Error(`不是有效数字：${raw}`)
      return n
    }

    function isZh() {
      try {
        return String(navigator.language || 'zh').toLowerCase().startsWith('zh')
      } catch {
        return true
      }
    }

    const t = (zh, en) => (isZh() ? zh : en)

    function ModelPanel() {
      const [status, setStatus] = React.useState(null)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [drafts, setDrafts] = React.useState({})
      const [keys, setKeys] = React.useState({})
      const [newModels, setNewModels] = React.useState({})
      const emptyProvider = { id: '', displayName: '', api: 'openai-completions', baseURL: '', apiKeyEnv: '', model: '', contextWindow: '' }
      const [newProvider, setNewProvider] = React.useState(emptyProvider)

      const applyStatus = React.useCallback(next => {
        setStatus(next)
        setError('')
      }, [])

      const reload = React.useCallback(async () => {
        try {
          setError('')
          applyStatus(await call('admin-status'))
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : String(caught))
        }
      }, [applyStatus])

      React.useEffect(() => {
        reload()
      }, [reload])

      const run = React.useCallback(async (task) => {
        setBusy(true)
        setError('')
        setNotice('')
        try {
          const next = await task()
          if (next !== undefined) applyStatus(next)
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : String(caught))
        } finally {
          setBusy(false)
        }
      }, [applyStatus])

      const draftFor = (providerId, model) => {
        const key = `${providerId}/${model.id}`
        return drafts[key] ?? {}
      }

      const patchDraft = (providerId, modelId, patch) => {
        const key = `${providerId}/${modelId}`
        setDrafts(previous => ({ ...previous, [key]: { ...(previous[key] ?? {}), ...patch } }))
      }

      const clearDraft = (providerId, modelId) => {
        const key = `${providerId}/${modelId}`
        setDrafts(previous => {
          const next = { ...previous }
          delete next[key]
          return next
        })
      }

      const saveModel = (provider, model) => run(async () => {
        const draft = draftFor(provider.id, model)
        const contextWindow = draft.contextWindow !== undefined
          ? numberOrNull(draft.contextWindow)
          : (model.contextWindow ?? null)
        const maxTokens = draft.maxTokens !== undefined
          ? numberOrNull(draft.maxTokens)
          : (model.maxTokens ?? null)
        const temperature = draft.temperature !== undefined
          ? numberOrNull(draft.temperature)
          : (model.temperature ?? null)
        const prefixCache = draft.prefixCache !== undefined ? !!draft.prefixCache : !!model.prefixCache
        const cacheKey = draft.cacheKey !== undefined ? String(draft.cacheKey) : (model.cacheKey ?? '')
        const next = await call('admin-save-model', {
          provider: provider.id,
          model: model.id,
          contextWindow,
          maxTokens,
          temperature,
          prefixCache,
          cacheKey,
        })
        clearDraft(provider.id, model.id)
        setNotice(t('已保存。如下一次请求仍未生效，请重载 provider 或重启 DSH。', 'Saved. If the next request still misses, reload the provider or restart DSH.'))
        return next
      })

      const saveKey = (provider) => run(async () => {
        const key = (keys[provider.id] ?? '').trim()
        if (key === '') throw new Error(t('请先输入 API Key', 'Enter an API key first'))
        const next = await call('admin-save-key', { provider: provider.id, key })
        setKeys(previous => ({ ...previous, [provider.id]: '' }))
        return next
      })

      const addModel = (provider) => run(async () => {
        const id = (newModels[provider.id] ?? '').trim()
        if (id === '') throw new Error(t('请先输入模型 id', 'Enter a model id first'))
        const next = await call('admin-add-model', { provider: provider.id, model: id })
        setNewModels(previous => ({ ...previous, [provider.id]: '' }))
        return next
      })

      const removeModel = (provider, model) => {
        if (!window.confirm(t(`删除模型 ${provider.id}/${model.id}？`, `Remove model ${provider.id}/${model.id}?`))) return
        void run(() => call('admin-remove-model', { provider: provider.id, model: model.id }))
      }

      const removeProvider = (provider) => {
        if (!window.confirm(t(`删除供应商 ${provider.id} 及其全部模型？`, `Remove provider ${provider.id} and all its models?`))) return
        void run(() => call('admin-remove-provider', { id: provider.id }))
      }

      const addProvider = () => run(async () => {
        const p = newProvider
        if (p.id.trim() === '' || p.api.trim() === '' || p.baseURL.trim() === '' || p.model.trim() === '') {
          throw new Error(t('供应商 id、协议、端点、首个模型 id 都要填', 'Provider id, protocol, endpoint and first model id are required'))
        }
        const payload = {
          id: p.id.trim(),
          api: p.api,
          baseURL: p.baseURL.trim(),
          model: p.model.trim(),
          displayName: p.displayName.trim() || undefined,
          apiKeyEnv: p.apiKeyEnv.trim() || undefined,
          contextWindow: p.contextWindow === '' ? undefined : Number(p.contextWindow),
        }
        const next = await call('admin-add-provider', payload)
        setNewProvider(emptyProvider)
        return next
      })

      const setProviderField = (field, value) => {
        setNewProvider(previous => ({ ...previous, [field]: value }))
      }

      const header = h('div', { style: styles.header },
        h('h2', { style: styles.title }, t('模型管理', 'Models')),
        h('button', { type: 'button', style: styles.subtle, onClick: reload, disabled: busy }, t('刷新', 'Refresh')),
        busy ? h('span', { style: styles.muted }, t('保存中…', 'Saving…')) : null,
        status?.defaultModel
          ? h('span', { style: { ...styles.muted, marginLeft: 'auto' } },
              t('默认：', 'Default: '),
              `${status.defaultModel.provider}/${status.defaultModel.model}`,
              status.defaultModel.reasoningEffort ? ` · ${status.defaultModel.reasoningEffort}` : '')
          : null,
      )

      if (status === null && error === '') {
        return h('div', { style: styles.root }, h('div', { style: styles.inner }, header, h('div', { style: styles.muted }, t('加载中…', 'Loading…'))))
      }

      const providers = status?.providers ?? []

      return h('div', { style: styles.root },
        h('div', { style: styles.inner },
          header,
          h('div', { style: { ...styles.muted, marginBottom: '10px' } },
            t(
              '前缀缓存保存后下一次请求生效；如未生效，重载 provider 或重启 DSH。cache key 按模型区分，留空自动生成。',
              'Prefix cache applies on the next request; reload the provider or restart DSH if it does not. Keys are per model; leave empty to auto-generate.',
            )),
          error !== '' ? h('div', { style: styles.error }, error) : null,
          notice !== '' ? h('div', { style: { color: SUCCESS, fontSize: '12px', marginBottom: '10px' } }, notice) : null,
          providers.length === 0
            ? h('div', { style: { ...styles.muted, margin: '12px 0' } }, t('还没有供应商。', 'No providers yet.'))
            : providers.map(provider => {
                const models = provider.models ?? []
                return h('div', { key: provider.id, style: styles.card },
                  h('div', { style: styles.row },
                    h('span', { style: { fontWeight: 600, fontSize: '14px' } }, provider.displayName),
                    h('span', { style: styles.muted }, provider.id),
                    provider.api ? h('span', { style: styles.muted }, `· ${provider.api}`) : null,
                    h('span', {
                      style: {
                        marginLeft: 'auto',
                        fontSize: '12px',
                        color: provider.keyConfigured ? SUCCESS : WARN,
                      },
                    }, provider.keyConfigured ? t('Key 已配置', 'Key configured') : t('Key 未配置', 'Key missing')),
                  ),
                  provider.baseURL ? h('div', { style: { ...styles.muted, marginTop: '2px' } }, provider.baseURL) : null,
                  h('div', { style: { ...styles.row, marginTop: '10px' } },
                    h('input', {
                      type: 'password',
                      autocomplete: 'new-password',
                      placeholder: t('输入新的 API Key', 'New API key'),
                      value: keys[provider.id] ?? '',
                      onChange: event => setKeys(previous => ({ ...previous, [provider.id]: event.target.value })),
                      style: { ...styles.input, flex: '1 1 220px' },
                    }),
                    h('button', { type: 'button', style: styles.button, disabled: busy, onClick: () => void saveKey(provider) }, t('保存 Key', 'Save key')),
                    h('button', { type: 'button', style: styles.danger, disabled: busy, onClick: () => removeProvider(provider) }, t('删除供应商', 'Remove provider')),
                  ),
                  h('div', { style: { overflowX: 'auto', marginTop: '10px' } },
                    h('table', { style: styles.table },
                      h('thead', {},
                        h('tr', {},
                          h('th', { style: styles.th }, t('模型', 'Model')),
                          h('th', { style: styles.th }, t('上下文窗口', 'Context window')),
                          h('th', { style: styles.th }, t('最大输出', 'Max output')),
                          h('th', { style: styles.th }, t('温度', 'Temperature')),
                          h('th', { style: styles.th }, t('前缀缓存', 'Prefix cache')),
                          h('th', { style: styles.th }, ''),
                        ),
                      ),
                      h('tbody', {},
                        models.length === 0
                          ? h('tr', {}, h('td', { style: styles.td, colSpan: 6 }, h('span', { style: styles.muted }, t('没有模型', 'No models'))))
                          : models.map(model => {
                              const draft = draftFor(provider.id, model)
                              const contextWindow = draft.contextWindow !== undefined ? draft.contextWindow : (model.contextWindow ?? '')
                              const maxTokens = draft.maxTokens !== undefined ? draft.maxTokens : (model.maxTokens ?? '')
                              const temperature = draft.temperature !== undefined ? draft.temperature : (model.temperature ?? '')
                              const prefixCache = draft.prefixCache !== undefined ? !!draft.prefixCache : !!model.prefixCache
                              const cacheKey = draft.cacheKey !== undefined ? draft.cacheKey : (model.cacheKey ?? '')
                              const gpt61 = /^gpt-6\.1/.test(String(model.id || ''))
                              return h('tr', { key: model.id },
                                h('td', { style: styles.td },
                                  h('div', { style: { fontWeight: 500 } }, model.name ?? model.id),
                                  (model.name ?? model.id) !== model.id ? h('div', { style: { ...styles.muted, fontSize: '11px' } }, model.id) : null,
                                ),
                                h('td', { style: styles.td },
                                  h('input', {
                                    type: 'number',
                                    min: 1,
                                    placeholder: t('默认', 'default'),
                                    value: contextWindow,
                                    onChange: event => patchDraft(provider.id, model.id, { contextWindow: event.target.value }),
                                    style: { ...styles.input, ...styles.inputSmall },
                                  }),
                                ),
                                h('td', { style: styles.td },
                                  h('input', {
                                    type: 'number',
                                    min: 1,
                                    placeholder: t('默认', 'default'),
                                    value: maxTokens,
                                    onChange: event => patchDraft(provider.id, model.id, { maxTokens: event.target.value }),
                                    style: { ...styles.input, ...styles.inputSmall },
                                  }),
                                ),
                                h('td', { style: styles.td },
                                  h('input', {
                                    type: 'number',
                                    min: 0,
                                    max: 2,
                                    step: 0.1,
                                    placeholder: t('未设', 'unset'),
                                    value: temperature,
                                    onChange: event => patchDraft(provider.id, model.id, { temperature: event.target.value }),
                                    style: { ...styles.input, width: '80px' },
                                  }),
                                ),
                                h('td', { style: { ...styles.td, minWidth: '190px' } },
                                  h('label', { style: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: SECONDARY, whiteSpace: 'nowrap' } },
                                    h('input', {
                                      type: 'checkbox',
                                      checked: prefixCache,
                                      onChange: event => patchDraft(provider.id, model.id, { prefixCache: event.target.checked }),
                                    }),
                                    t('前缀缓存', 'Prefix cache'),
                                  ),
                                  prefixCache
                                    ? h('div', { style: { ...styles.tag, marginTop: '4px' } }, t('需 cache key', 'cache key needed'))
                                    : (gpt61 ? h('div', { style: { ...styles.tagOk, marginTop: '4px' } }, t('缓存已验证', 'cache verified')) : null),
                                  h('input', {
                                    type: 'text',
                                    placeholder: t('留空自动', 'auto'),
                                    value: cacheKey,
                                    onChange: event => patchDraft(provider.id, model.id, { cacheKey: event.target.value }),
                                    style: { ...styles.input, width: '150px', marginTop: '4px' },
                                  }),
                                ),
                                h('td', { style: { ...styles.td, whiteSpace: 'nowrap' } },
                                  h('button', { type: 'button', style: styles.button, disabled: busy, onClick: () => void saveModel(provider, model) }, t('保存', 'Save')),
                                  ' ',
                                  h('button', { type: 'button', style: styles.danger, disabled: busy, onClick: () => removeModel(provider, model) }, t('删除', 'Remove')),
                                ),
                              )
                            }),
                      ),
                    ),
                  ),
                  h('div', { style: { ...styles.row, marginTop: '10px' } },
                    h('input', {
                      placeholder: t('新模型 id', 'New model id'),
                      value: newModels[provider.id] ?? '',
                      onChange: event => setNewModels(previous => ({ ...previous, [provider.id]: event.target.value })),
                      style: { ...styles.input, flex: '1 1 180px' },
                    }),
                    h('button', { type: 'button', style: styles.subtle, disabled: busy, onClick: () => void addModel(provider) }, t('添加模型', 'Add model')),
                  ),
                )
              }),
          h('div', { style: styles.card },
            h('div', { style: { fontWeight: 600, fontSize: '14px' } }, t('添加供应商', 'Add provider')),
            h('div', { style: styles.formGrid },
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('供应商 id', 'Provider id')),
                h('input', { value: newProvider.id, onChange: event => setProviderField('id', event.target.value), placeholder: 'my-gateway', style: styles.input }),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('显示名', 'Display name')),
                h('input', { value: newProvider.displayName, onChange: event => setProviderField('displayName', event.target.value), placeholder: t('可选', 'optional'), style: styles.input }),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('协议', 'Protocol')),
                h('select', { value: newProvider.api, onChange: event => setProviderField('api', event.target.value), style: styles.input },
                  ['openai-completions', 'openai-responses', 'anthropic-messages', 'google-generative-ai'].map(api => h('option', { key: api, value: api }, api)),
                ),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('端点', 'Endpoint')),
                h('input', { value: newProvider.baseURL, onChange: event => setProviderField('baseURL', event.target.value), placeholder: 'https://gateway.example/v1', style: styles.input }),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('密钥引用名', 'Credential reference')),
                h('input', { value: newProvider.apiKeyEnv, onChange: event => setProviderField('apiKeyEnv', event.target.value), placeholder: 'MY_GATEWAY_API_KEY', style: styles.input }),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('首个模型 id', 'First model id')),
                h('input', { value: newProvider.model, onChange: event => setProviderField('model', event.target.value), placeholder: 'gpt-6.2', style: styles.input }),
              ),
              h('label', { style: styles.formField },
                h('span', { style: styles.formLabel }, t('上下文窗口', 'Context window')),
                h('input', { type: 'number', min: 1, value: newProvider.contextWindow, onChange: event => setProviderField('contextWindow', event.target.value), placeholder: t('可选', 'optional'), style: styles.input }),
              ),
            ),
            h('div', { style: { ...styles.row, marginTop: '10px' } },
              h('button', { type: 'button', style: styles.button, disabled: busy, onClick: () => void addProvider() }, t('添加供应商', 'Add provider')),
            ),
          ),
        ),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'model-admin',
          order: 45,
          label: () => (isZh() ? '模型' : 'Models'),
        }, ModelPanel))
      },
    }
  },
})
