# Folia · 纯静态演示站

[在线体验](https://folia-ce.cn/) · 上游项目 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major)（AGPL-3.0）

这是 Folia v0.8.2 的纯静态改造版：应用现在由 B站 Toy 托管，在线音源里只有网易云能登录（ncmapi），QQ / 酷狗匿名搜索。

## 这个版本做了什么

- **打开先看到内置曲库**：资料库首页保留内置的「推荐」歌单（4 首内置真实录音），在线组的页签（推荐 / 电台 / 专辑 / 探索）也恢复了原版；Bravais 墙面的 Folia 页签使用同一张歌单。
- **搜索走平台音源**：网易云走 `ncmapi.bixygames.com`（搜索、歌词、取链、扫码登录），QQ 音乐 / 酷狗走初叶 Meting（酷狗能直接播，QQ 会员歌取不到地址）。
- **歌词匹配支持多平台**：播放页的匹配歌词窗口提供网易云、QQ 音乐、酷狗、AMLLDB 四个来源。
- **只有网易云登录**：原版的登录窗口和入口都回来了（首页的登录面板、右下角账号切换器、账号面板、命令面板的登录命令）。目前只有网易云的网页音源配好了后端（ncmapi 扫码登录），登录态是那家 API 的 cookie，存在本机 localStorage；QQ / 酷狗在网页端没有配置 API，登录窗口里会标「Web 端未配置 API」。
- **Toy 沉浸式全屏**：进入播放页（歌词可视化舞台）时调用 B站 Toy JS SDK 的 `setContainerMode({ immersive: true })`，离开时恢复；普通浏览器里没有 `window.toy`，这一步什么也不做。
- **内置歌曲是真实录音**：4 首可自由分发的真实录音（CC BY 4.0），真实歌名/专辑/歌词，歌词按音频对齐成增强 LRC；来源与署名见 [ATTRIBUTION.md](ATTRIBUTION.md)。
- **本地功能保留**：本地页签、导入音乐文件夹、本地歌词匹配等原功能不变。
- **纯静态**：没有 `/api` 请求；第三方公开 API 由浏览器直连。PWA 在演示站关闭，避免旧 Service Worker 缓存导致发版后看不到新版本。

其余界面、歌词动画、主题、设置都沿用 Folia 0.8.2。

## 内置模组

站点随包内置了 40 个只注册歌词动画 / 背景的模组（来自 Folium 模组市场、本机 LIZI 形态，以及本机的活字印刷与字潮），默认全部加载；设置 → 高级 → 模组 里只有开关，不再提供导入、市场安装、更新或卸载。来源、作者与许可见 [MODS.md](MODS.md)。

## 内置曲目

| 曲名 | 艺人 | 专辑 | 时长 |
| --- | --- | --- | --- |
| Swansong | Josh Woodward | Breadcrumbs (2009) | 2:01 |
| She Dreams in Blue | Josh Woodward | Not Quite Connected (2007) | 2:15 |
| I'm Letting Go | Josh Woodward | The Simple Life (2008) | 2:13 |
| California Lullabye | Josh Woodward | The Beautiful Machine (2014) | 2:20 |

四首均为 Josh Woodward 官网原始录音，CC BY 4.0；完整署名、原始链接与修改说明见 [ATTRIBUTION.md](ATTRIBUTION.md)。

## 第三方接口说明

平台搜索与歌词依赖以下公开服务，均非本项目控制，可能限流、改字段或下线：

- 网易云：`ncmapi.bixygames.com`（搜索、歌词、取链、扫码登录）
- QQ 音乐 / 酷狗：`musicapi.bixygames.com` 的初叶 Meting 接口（搜索、歌词、取链，`server=tencent` / `kugou`）

因此 QQ 会员歌取不到地址；网易云未登录时只给免费歌，登录后按账号的会员权限取链；酷狗现在可以直接播放。

## 本地开发与构建

需要 Node.js 24+。

```bash
npm ci
npm run dev

# 自定义域名部署（站点根目录）
FOLIA_BASE_PATH=/ FOLIA_PWA=off npx vite build
# 本地根路径预览
npx vite build && npx vite preview
```

`FOLIA_BASE_PATH` 会写进所有资源地址；`FOLIA_PWA=off` 关闭 Service Worker 与 manifest 生成（演示站默认关闭）。子路径部署时把它改成 `/folia-web/` 即可。

### B站 Toy 包

应用现在通过 B站 Toy 发布。完整链路（构建参数、裁剪插件、SDK 注入、产物检查、验证与提交）见 [docs/toy-build.md](docs/toy-build.md)：

```bash
npm run build:toy   # 产出 dist-toy/ 与 toy-folia.zip
```

不要用 `npm run build` 产 Toy 包：那条是普通网页构建，资源是绝对路径且带 PWA。

## 部署

GitHub Pages 现在只发布一张跳转页：`.github/workflows/deploy-pages.yml` 把 `folia-ce.cn` 指到 `https://www.bilibili.com/toy/foila/index.html`。应用本体按 [docs/toy-build.md](docs/toy-build.md) 打成 Toy 包，用 `toy` CLI 提交审核后由 B站 Toy 托管。

## 目录说明

- `src/demo/`：内置曲目数据、首页推荐歌单的播种。
- `src/search/publicSearch.ts`：第三方公开 API 的搜索、歌词与播放地址适配。
- `public/demo/audio/`、`public/demo/covers/`：内置曲目的音频与封面。
- `vite.config.ts`：`FOLIA_BASE_PATH`（部署基路径）与 `FOLIA_PWA`（关闭 PWA）两个构建开关。
- `docs/toy-build.md`：B站 Toy 构建、打包、验证与提交的完整说明。

## 许可

上游 Folia 以 AGPL-3.0 发布，本仓库沿用同一许可，见 [LICENSE](LICENSE)。内置曲目是真实录音，各自许可见 [ATTRIBUTION.md](ATTRIBUTION.md)。
