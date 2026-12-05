# 发布步骤

这个目录是 `@fonlan/dsh-model-panel` 的发布副本。发布前先确认：

1. `@fonlan/dsh-model-router` **0.4.0+** 已经发布（npm 或 GitHub release），否则面板会 404；
2. 仓库地址和 `package.json` 里的 `repository` / `bugs` / `homepage` 一致；如果不是 `github.com/LWELY/dsh-model-panel`，先改这三处；
3. 没有把任何 API Key、`.env`、`.credentials.yaml` 带进目录。

## GitHub

```sh
cd D:\dsh\publish\dsh-model-panel
git init
git add .
git commit -m "feat: conversation-tab model management panel"
git branch -M main
git remote add origin https://github.com/LWELY/dsh-model-panel.git
git push -u origin main
git tag v0.1.0
git push origin v0.1.0
```

在 GitHub 上创建 `v0.1.0` Release，Release 说明里写清楚：

- 需要 `@fonlan/dsh-model-router >= 0.4.0`
- 安装命令
- 第一句没有缓存是正常的

## npm（可选）

```sh
npm login
npm publish --access public
```

包名是 `@fonlan/dsh-model-panel`，`publishConfig.access` 已设为 public。

## 发布后验证

```sh
dsh plugin --profile web add @fonlan/dsh-model-router@0.4.0
dsh plugin --profile web add @fonlan/dsh-model-panel@0.1.0
```

刷新 DSH 页面，确认「模型」标签出现；打开后确认供应商/模型能加载。若 404，先检查 router 版本。
