# Folia · 纯静态示例版

[在线体验](https://furry-maimai-fork.github.io/folia-web/) · 上游项目 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major)（AGPL-3.0）

这是把 Folia v0.8.2 改成的**纯静态演示站**：整个应用就是一批 HTML / JS / CSS / 音频文件，部署在 GitHub Pages 上，不需要服务器、不需要后端、也不需要任何音乐平台的账号。

## 和上游的区别

- **没有登录功能**：登录窗口、账号入口、启动时的账号读取与平台登录请求都已移除；构建里也不带网易云 / QQ 音乐 / 酷狗等在线音源。
- **打开就是电台墙**：启动直接进入播放队列的电台墙形态，不弹版本说明、资料库界面选择或播放落点引导。
- **内置 4 首歌与逐字歌词**：音频、封面、歌词都在仓库里（`public/demo/` 与 `src/demo/`），由本项目用合成器生成，词曲原创，不涉及第三方版权。歌词是增强 LRC（每个字一个时间戳），播放时会跟着歌词做逐字动画。
- **纯静态**：没有 `/api` 请求，没有跨域中转，所有资源同源。PWA 在演示站关闭，避免旧 Service Worker 缓存导致发版后看不到新版本。

其余界面、歌词动画、主题、设置都沿用 Folia 0.8.2。

## 内置曲目

| 曲目 | 时长 |
| --- | --- |
| 星屑来信 | 1:14 |
| 雨停之前 | 1:21 |
| 夜航 | 1:08 |
| 早安，云端 | 1:04 |

## 本地开发与构建

需要 Node.js 24+。

```bash
npm ci
npm run dev        # 本地开发服务器
```

构建纯静态产物：

```bash
# GitHub Pages 项目页（子路径部署）
FOLIA_BASE_PATH=/folia-web/ FOLIA_PWA=off npx vite build
# 本地根路径预览
npx vite build && npx vite preview
```

`FOLIA_BASE_PATH` 会写进所有资源地址；`FOLIA_PWA=off` 关闭 Service Worker 与 manifest 生成（演示站默认关闭）。

## 部署

仓库已带 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)：推 `main` 或手动触发即构建并发布到 GitHub Pages。

仓库设置里把 **Settings → Pages → Build and deployment → Source** 选成 **GitHub Actions** 即可；项目页地址是 `https://<owner>.github.io/folia-web/`。

## 目录说明

- `src/demo/`：内置曲目数据、静态资源地址、逐字歌词解析与启动播种（`seed.ts`）。
- `public/demo/audio/`、`public/demo/covers/`：4 首示例曲目的 MP3 与封面。
- `src/services/onlineMusic/web/index.ts`：网页版音源列表，这里刻意为空（不加载任何在线平台）。
- `vite.config.ts`：`FOLIA_BASE_PATH`（子路径部署）与 `FOLIA_PWA`（关闭 PWA）两个构建开关。

## 许可

上游 Folia 以 AGPL-3.0 发布，本仓库沿用同一许可，见 [LICENSE](LICENSE)。内置示例曲目的音频、封面与歌词由本项目生成，随仓库以同一许可提供。
