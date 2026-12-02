# Folia · Static Demo

[Live demo](https://furry-maimai-fork.github.io/folia-web/) · Upstream [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) (AGPL-3.0)

A pure-static build of Folia v0.8.2, served by GitHub Pages. No own server, no sign-in.

## What this build does

- **Home is a single “Recommended” page**: launch lands on the library home with nothing but the bundled tracks. It no longer forces the radio wall or the player; the wall form is back to the default poster wall (returning visitors are migrated once).
- **Search works**: the home search box searches the bundled library (“Recommended” source) and can be switched to NetEase, QQ Music and Kugou. Those platforms are queried through third-party public APIs; NetEase/QQ play when the aggregator returns an address, Kugou is search-only.
- **No sign-in**: the login window, account entries, startup account reads and platform login requests are gone. Platforms are used anonymously for search only.
- **Bundled songs are real recordings**: four freely distributable recordings (public domain / CC) with their real titles, artists, lyrics and licences — see [ATTRIBUTION.md](ATTRIBUTION.md).
- **Pure static**: no `/api` calls of its own; the third-party APIs are hit directly by the browser. PWA is off on the demo site so deploys are visible immediately.

Everything else — interface, lyric visualisers, themes, settings — is Folia 0.8.2.

## Third-party endpoints

Platform search depends on public services that this project does not control and that may rate-limit, change fields or disappear:

- NetEase / QQ Music: `api.vkeys.cn` (search, lyrics, QQ stream URL), `music-api.gdstudio.xyz` (NetEase stream URL)
- Kugou: `api.i-meto.com` (search, lyrics; the public instance has no stream URL)

So Kugou results are browse-only, QQ is often a preview clip, and some NetEase songs have no address.

## Build

Requires Node.js 24+.

```bash
npm ci
npm run dev

# GitHub Pages project site (sub-path)
FOLIA_BASE_PATH=/folia-web/ FOLIA_PWA=off npx vite build
```

`FOLIA_BASE_PATH` prefixes every asset URL; `FOLIA_PWA=off` skips the service worker and manifest.

## Deploy

[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds and publishes on every push to `main`. Set **Settings → Pages → Source** to **GitHub Actions**.

## License

AGPL-3.0, same as upstream (see [LICENSE](LICENSE)). The bundled recordings keep their own licences, listed in [ATTRIBUTION.md](ATTRIBUTION.md).
