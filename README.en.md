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

| Title | Artist | Album | Length |
| --- | --- | --- | --- |
| Swansong | Josh Woodward | Breadcrumbs (2009) | 2:01 |
| She Dreams in Blue | Josh Woodward | Not Quite Connected (2007) | 2:15 |
| I'm Letting Go | Josh Woodward | The Simple Life (2008) | 2:13 |
| California Lullabye | Josh Woodward | The Beautiful Machine (2014) | 2:20 |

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

[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds and publishes on every push to `main`. Set **Settings → Pages → Source** to **GitHub Actions**; the custom domain is `folia-ce.cn`.

## License

AGPL-3.0, same as upstream (see [LICENSE](LICENSE)). The bundled recordings keep their own licences, listed in [ATTRIBUTION.md](ATTRIBUTION.md).
