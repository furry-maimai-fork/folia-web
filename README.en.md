# Folia · Static Demo

[Live demo](https://folia-ce.cn/) · Upstream [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) (AGPL-3.0)

A pure-static build of Folia v0.8.2, served by GitHub Pages at folia-ce.cn. No own server, no sign-in.

## What this build does

- **Opens on the built-in library**: the library home starts on the grid's Folia tab with an auto-created “推荐” playlist holding the four bundled recordings; the Bravais wall's Folia tab uses the same playlist.
- **Search defaults to NetEase**: the home search box opens on NetEase, with QQ Music, Kugou and Recommended available as other sources. The platforms are queried through third-party public APIs; NetEase/QQ play when an address is returned, Kugou is search-only on the public instance.
- **Lyric matching covers several platforms**: the match-lyrics window offers NetEase, QQ Music, Kugou and AMLLDB.
- **No sign-in**: the login window, account entries, startup account reads and platform login requests are gone. Platforms are used anonymously for search only.
- **Bundled songs are real recordings**: four freely distributable CC BY 4.0 recordings with their real titles, albums and lyrics, aligned to the audio as enhanced LRC — see [ATTRIBUTION.md](ATTRIBUTION.md).
- **Local library is untouched**: the Local tab, folder import and local lyric matching keep working as upstream.
- **Pure static**: no `/api` calls of its own; the third-party APIs are hit directly by the browser. PWA is off on the demo site so deploys are visible immediately.

Everything else — interface, lyric visualisers, themes, settings — is Folia 0.8.2.

## Bundled mods

The site ships 37 lyric-visualizer / background mods from the Folium mod market and the local LIZI stages and loads all of them by default. Settings → Advanced → Mods only keeps the switches; there is no import, market install, update or uninstall. Sources, authors and licences are in [MODS.md](MODS.md).

## Bundled tracks

Folia is an online music player built around full-screen, immersive lyrics. It supports Kugou, QQ Music, Navidrome, and local music libraries; the desktop app also supports Bodian Music, YouTube Music, and Spotify, and source mods add more platforms (NetEase Cloud Music comes from a third-party source mod in the mod market). Smart lyric matching, AI-generated color themes, and a range of full-screen lyric animations make listening feel different.

All four are original recordings from Josh Woodward's site, CC BY 4.0; full attribution and modification notes are in [ATTRIBUTION.md](ATTRIBUTION.md).

## Third-party endpoints

Platform search and lyrics depend on public services this project does not control and that may rate-limit, change fields or disappear:

- NetEase / QQ Music: `api.vkeys.cn` (search, lyrics, QQ stream URL), `music-api.gdstudio.xyz` (NetEase stream URL)
- Kugou: `api.i-meto.com` (search, lyrics; the public instance has no stream URL)

So Kugou results are browse-only, QQ is often a preview clip, and some NetEase songs have no address.

## Build

Requires Node.js 24+.

```bash
npm ci
npm run dev

# Custom-domain deployment (site root)
FOLIA_BASE_PATH=/ FOLIA_PWA=off npx vite build
# Local root preview
npx vite build && npx vite preview
```

`FOLIA_BASE_PATH` prefixes every asset URL; `FOLIA_PWA=off` skips the service worker and manifest. Use `/folia-web/` instead for a project-site deployment.

## Deploy

https://github.com/user-attachments/assets/fd27f4f0-64b9-4c57-8c3b-10df767f934b

https://github.com/user-attachments/assets/704f195a-2194-434b-86e8-8f36290e5cc4

### Selected styles

<table>
  <tr>
    <td width="50%">
      <img src="./img/preview-fume.png" alt="Fume preview" />
    </td>
    <td width="50%">
      <img src="./img/preview-lumi.png" alt="Luminous preview" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Fume</strong></td>
    <td align="center"><strong>Luminous</strong></td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./img/preview-cad.png" alt="Mindscape preview" />
    </td>
    <td width="50%">
      <img src="./img/preview-pat.png" alt="Partita preview" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Mindscape</strong></td>
    <td align="center"><strong>Partita</strong></td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./img/preview-cappella.jpg" alt="Cappella preview" />
    </td>
    <td width="50%">
      <img src="./img/preview-tilt.png" alt="Tilt preview" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Cappella</strong></td>
    <td align="center"><strong>Tilt</strong></td>
  </tr>
    <tr>
    <td width="50%">
      <img src="./img/preview-diorama.png" alt="Diorama preview" />
    </td>
    <td width="50%">
      <img src="./img/preview-pendolo.png" alt="Pendolo preview" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Diorama</strong></td>
    <td align="center"><strong>Pendolo</strong></td>
  </tr>
</table>

Each lyric animation has its own typography, mood, and tunable parameters, giving full-screen lyrics the richness of a lyric video while staying responsive to any window size.

## Features

| Feature | Description |
| --- | --- |
| Online search and playback | Search for songs, artists, or albums and play them; covers and lyrics load automatically. |
| Local music | Import local audio files. Folia stores the index locally and never uploads file contents. See [Local Library Management](docs/local-library-management.md) (Chinese). |
| Smart lyric matching | Local songs are matched to online lyrics and covers automatically; you can correct matches by hand. |
| Local lyric files | Loads `.lrc`, `.vtt`, `.ttml`, `.qrc`, `.yrc`, and `.krc` files with the same name in the same folder, as well as embedded LRC lyrics. Supports the enhanced word-by-word formats produced by LDDC. |
| Now Playing integration | Connects to a local [Now Playing](https://github.com/Widdit/now-playing-service/) service to take song, timeline, and lyric data from external players and drive Folia's stage view and full-screen lyrics. |
| AI themes | Generates immersive backgrounds and visual parameters from a song's mood and lyrics. |
| Multi-platform | Deploy as a web app or install the packaged desktop app. |
| Mods | On desktop, Folium mods can add lyric animations, backgrounds, player-page layers, commands, music sources, and more. The mod market lives in **Settings → Mods**, where you install, update, and uninstall mods. See [Mods](#mods-folium-2). |

## Get Folia

The desktop app bundles both frontend and backend, so it works right after install.

### One-click deployment

To put the web app online quickly, follow the [Vercel deployment guide](https://folia-site.cielaniska.top/guide/deploy-vercel).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/chthollyphile/folia-major)

Folia also deploys to Cloudflare in one click; adapt the Vercel guide accordingly.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/chthollyphile/folia-major)

On Vercel and Cloudflare, QQ Music no longer needs a separate, always-on API instance: set `VITE_QQ_API_BASE` to `/api/qq` and add a `QQ_SESSION_SECRET` (a server-side secret, **without the `VITE_` prefix**). This setup supports login by scanning a QR code with WeChat or mobile QQ (mobile QQ requires qq-music-api 3.3.3 or later), and you must log in before playback. On Cloudflare you can also bind a Durable Object so QQ QR login uses a long-lived connection and gains QR login with the QQ Music app. For full steps, platform differences, and troubleshooting, see the [QQ Music deployment guide](docs/qq-music-deployment.md) (Chinese).

Self-hosters can use the [Docker Compose full-stack deployment](deploy/docker/README.md). Access to local music folders requires a trusted HTTPS secure context; the deployment docs cover NAS reverse proxies and certificate requirements.

The web build and the Docker stack come with Kugou and QQ Music; NetEase Cloud Music no longer ships with Folia. To use it in a web deployment of your own, we recommend the community mod [folium-netease](https://github.com/irtrdr/folium-netease) (maintained by a third party): on Docker, use its image and Compose override file (see [NetEase Cloud Music in the Docker docs](deploy/docker/README.md#网易云), Chinese); on Vercel, Cloudflare and other static deployments, load its web module through `VITE_FOLIA_WEB_SOURCES` (see [External web source modules](docs/folium/web-sources.md), Chinese). Without it, lyrics can still come from the platforms' web endpoints through the anonymous lyric fallback.

### Direct download

- **Windows / macOS / Linux**: Download the latest installers from the [Releases page](https://github.com/chthollyphile/folia-major/releases/latest).
- **Arch Linux**: Install [folia-major-bin](https://aur.archlinux.org/packages/folia-major-bin) from the AUR.
- **Flatpak**: A community-maintained third-party Flatpak is available on [Flatpark](https://flatpark.org/apps/top.izuna.foliamajor/).
- **Android**: Third-party community ports are listed under [Mobile](#mobile) below.

> [!IMPORTANT]
> If GitHub Releases is slow from mainland China, download from [Quark](https://pan.quark.cn/s/6e4c6fa3bc6f) or [Baidu](https://pan.baidu.com/s/1f0x3g-8PMcNCO-TJ5z1rPw?pwd=flia) instead. These links host stable installers for Windows and Apple silicon only.

> [!WARNING]
> **Kaspersky installed, and Folia opens to a black window with a crash dialog?**
>
> Kaspersky does not recognize the unsigned `Folia.exe`, puts it in a restricted group, and its System Watcher stops the page process.
>
> Fix: in Kaspersky, add `Folia.exe` to "Trusted applications" and tick "Do not monitor application activity", then quit Folia and open it again. Moving it to the Trusted group alone does not help. See [#1346](https://github.com/chthollyphile/folia-major/issues/1346).

For Linux packages, the Wayland / Hyprland remote control window, and other desktop details, see [Technical Notes](docs/technical.md) (Chinese).

### Mobile

| Option | Details |
| --- | --- |
| **PWA (recommended)** | Deploy the web or self-hosted version, then add it to your home screen from Chrome for Android or iOS Safari to use it as a PWA. |
| **Community ports (Android)** | [maimai993/folia-sonnet](https://github.com/maimai993/folia-sonnet) · [whycfawa/folia-android](https://github.com/whycfawa/folia-android) |
| **Build it yourself (Android)** | If you are comfortable with the tooling, package the web version as an installable APK with Capacitor. See the example repository [chthollyphile/folia-sonnet](https://github.com/chthollyphile/folia-sonnet). |

> [!NOTE]
> Community ports are third-party projects maintained independently by the community, and their features differ from the official desktop version. Please report any issues to the corresponding repository.

## Documentation and development

For the full user guide, visit [Folia Guide](https://folia-site.cielaniska.top/guide/).

Deployment, environment variables, local development, the Stage API, common scripts, and the tech stack are covered in [Technical Notes](docs/technical.md) (Chinese).

Before contributing, read the [Contributing Guide](CONTRIBUTING.en.md).

## Mods (Folium 2)

> [!NOTE]
> Mods are available in the desktop app only. From Folium 2 the mod system is on by default but installs and runs only officially signed source mods; turn on **Community mods** in **Settings → Mods** for the others.

Folium is Folia's mod platform. Mods can add lyric animation modes and background types, overlay content on the player page, add buttons and markers to the progress bar, register commands and settings sections, rewrite lyrics before they are displayed, and use native capabilities such as ffmpeg through a Node entry point. Mods run as trusted code: you confirm each mod in a native window before it is enabled, and confirm again after its files change.

- **Mod market**: **Settings → Mods** shows your installed mods and the [mod market](https://folium-compound.cielaniska.top) in one view: find mods by category or keyword, and install, update, or uninstall them in one click (an uninstalled mod's folder goes to the trash). You can also download a zip from the site and drag it into the Mods page.
- **Reporting problems**: Each mod is maintained by its author. When a mod misbehaves, use **Report a problem** in its detail to reach the author's repository instead of filing it with Folia.
- **Third-party sources and other works**: Third-party source mods, system plugins, and external programs are not kept in the market's repository; they are listed as links in Awesome-Folia and still show up in the in-app market.
- **Mods with an expired version range**: A mod whose manifest caps Folia (say `<0.8.0`) is not loaded on a newer Folia, but it still installs, and you can choose **Try loading anyway** in its detail.
- **Verification**: Every mod in the market carries a Folium signature and shows as **Verified** after install. Early-access mods that passed only the security review show as **Preview**. Third-party mods without a signature show as **Unverified** and still work.
- **Developing and contributing**: The [mod development and contribution guide](docs/folium/contributing.md) walks from your first mod and local debugging through submitting to the market, review and signing, and publishing updates.
- **API reference**: The [Folium API reference](docs/folium/api.md) is generated from the contract file and organized by registries, contexts, events, and services.
- **Platform spec**: The [Folium spec](mods/README.md) covers manifest fields, permissions, registry semantics, events, the security model, and versioning.
- **Example mods**: The repository's [`mods/`](mods/) folder covers lyric animations, tuning, the progress bar, player-page layers, and transparent video export.

## Sync Server

Folia offers an optional official sync server, `sync-server`, that syncs appearance settings and the AI theme library across devices. You host it yourself; it suits anyone who wants their color themes on every device.

Deployment options:

- **Cloudflare Workers / D1**: Serverless, no servers to maintain. Recommended.
  [![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/chthollyphile/folia-major/tree/main/sync-server)
- **Docker**: See the [Docker deployment folder](deploy/docker/README.md) for the image and Compose setup.
- **Self-hosted Node.js**: Uses SQLite; suits local machines or environments where Docker is inconvenient.

For environment variables, token setup, and deployment steps, see the [Sync Server deployment guide](https://folia-site.cielaniska.top/guide/deploy-sync). Once deployed, enter the server URL and `SYNC_TOKEN` in **Settings → Connections** to turn on sync.

## Local music and matching

Folia reads audio metadata plus lyrics and covers from the same folder, and can fill in song details from the online sources you have on (QQ Music, Kugou, and others). Automatic matching tries them in the sources' order. When a match is wrong, you can pick another candidate, restore the local data from the first import, or merge and split artist and album entries.

For importing, rescanning, matching, entry editing, playlists, caching, and troubleshooting, see [Local Library Management](docs/local-library-management.md) (Chinese).

## Community

Join the Discord to chat and get help.

[![Discord](https://img.shields.io/discord/1541051241822687232?logo=discord&logoColor=white&label=Join%20our%20Discord)](https://discord.gg/dMDBTHxeKd)

## Contributors

Thanks to everyone who has filed issues, reported bugs, suggested ideas, tested, or written code. Contributions are tracked under the all-contributors specification.

The list is long, so see [Contributors](CONTRIBUTORS.md).

## Legal and disclaimer

This project was developed with extensive AI assistance and may still contain subtle or hard-to-spot problems. We apologize for any inconvenience.

The project mainly showcases playback animation, interface design, and the engineering behind them. Copyright in the online streams, lyrics, album art, and other content shown in the app belongs to the respective rights holders.

This repository and its source code are for personal study, technical exchange, and non-profit testing only. Do not use them for commercial purposes. Users bear sole responsibility for any copyright dispute or other liability arising from distributing, modifying, or redistributing online resources; the developers accept no liability.

Please respect digital rights and support licensed music through official platforms whenever you can.

## Acknowledgements

Special thanks to these projects and resources:

- [chenmozhijin/LDDC](https://github.com/chenmozhijin/LDDC)
- [NeteaseCloudMusicApiEnhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced) (formerly Folia's NetEase Cloud Music backend)
- [chenglou/pretext](https://github.com/chenglou/pretext)
- [MakcRe/KuGouMusicApi](https://github.com/MakcRe/KuGouMusicApi)
- [paper-design/shaders](https://github.com/paper-design/shaders)
- [yakult-green-tea/qq-music-api](https://github.com/yakult-green-tea/qq-music-api)

Folia uses the [Apple Music-like Lyrics TTML word-by-word lyrics database](https://github.com/amll-dev/amll-ttml-db) for high-quality lyric files. Thanks to its authors and contributors.

## License

AGPL-3.0, same as upstream (see [LICENSE](LICENSE)). The bundled recordings keep their own licences, listed in [ATTRIBUTION.md](ATTRIBUTION.md).
