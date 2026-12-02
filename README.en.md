# Folia · Static Demo

[Live demo](https://furry-maimai-fork.github.io/folia-web/) · Upstream [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) (AGPL-3.0)

A pure-static build of Folia v0.8.2: one batch of HTML / JS / CSS / audio files served by GitHub Pages. No server, no backend, no music-platform account.

## Differences from upstream

- **No sign-in**: the login window, account entries, startup account reads and platform login requests are gone; the build carries no online source (NetEase / QQ Music / Kugou).
- **Opens on the radio wall**: launch lands on the queue's radio wall with no release-notes, library-interface or playback-destination prompt.
- **Four bundled songs with word-timed lyrics**: audio, covers and lyrics live in `public/demo/` and `src/demo/`. They are original synth tracks generated for this demo; the lyrics are enhanced LRC (one timestamp per character) and animate word by word.
- **Pure static**: no `/api` calls and no cross-origin relay. PWA is disabled on the demo site so a deploy is visible immediately.

Everything else — interface, lyric visualizers, themes, settings — is Folia 0.8.2.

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

AGPL-3.0, same as upstream. See [LICENSE](LICENSE). The bundled demo tracks (audio, covers, lyrics) were generated for this repository and are provided under the same license.
