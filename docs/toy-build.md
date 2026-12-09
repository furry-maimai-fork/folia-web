# B站 Toy 构建链路

这份文档回答一件事：**这个仓库怎么产出可以上传到 B站 Toy 的包**。包括构建命令、每个环节在做什么、产物要满足什么、怎么本地验证、怎么提交，以及审计里几个「找不到构建链路」的疑问。

当前结论：

- **没有独立的 Toy 入口**（没有 `toy.html`，也没有 `src/toy/`）。Toy 版和网页版是同一个 SPA，靠**构建参数 + 两个 Vite 插件**变成 Toy 包。
- 构建链路是接通的：`vite.config.ts` 里 `FOLIA_TOY=true` 时会挂 `toyTrimPlugin` 与 `toySdkPlugin`，并把 ICU 数据插件关掉（自 `7ae5feccb` 起）。
- 以前只有手敲命令，仓库里没有脚本（`dist-toy*` 是历史产物）；现在有 `npm run build:toy`，输出 `dist-toy/` 和 `toy-folia.zip`。
- 不要用 `npm run build` 产 Toy 包：那条是 Vercel API + 默认根路径的普通网页构建。

---

## 1. 一句话流程

```bash
npm ci
npm run build:toy          # 产出 dist-toy/ 与 toy-folia.zip
```

然后把 `toy-folia.zip` 交给 Toy CLI（先预览、再 `--yes` 提交，见第 7 节）。

---

## 2. 链路由什么组成

| 位置 | 作用 |
| --- | --- |
| `vite.config.ts` 的 `toyBuild` | `command === 'build' && process.env.FOLIA_TOY === 'true'` 时进入 Toy 模式 |
| `vite.config.ts` 的 `normalizeWebBase` | `FOLIA_BASE_PATH=./` 时把 `base` 设成 `./`，所有资源变相对路径 |
| `dev/build/toyTrimPlugin.mjs` | 裁剪 Toy 不需要的东西（见第 3 节） |
| `vite.config.ts` 的 `toySdkPlugin` | 只在 Toy 构建把 `toy-sdk.js` 注入 `index.html` |
| `src/services/toySdk.ts` | 封装 `window.toy`，提供沉浸全屏（`setContainerMode`） |
| `src/hooks/useToyImmersiveStage.ts` | 进入播放页（歌词可视化舞台）时开沉浸全屏，离开恢复 |
| `dev/build/buildToy.mjs` | `npm run build:toy` 的实现：设环境变量、跑 vite、检查产物、打 zip |

### 2.1 为什么没有 Toy 专用入口

Toy 页面就是 `index.html` 这份 SPA。Toy 和普通网页的差别只在：

1. 资源必须是相对路径（`./assets/...`），因为它挂在 `https://www.bilibili.com/toy/<slug>/` 或预览路径下；
2. 不需要 PWA / Service Worker；
3. 需要裁掉 Toy 上不必要的大块数据；
4. 需要引入 Toy 的 JS SDK，才能用容器的沉浸全屏等能力。

这些都是构建期的差别，不需要另一个 HTML 入口。

### 2.2 审计里那几条「没有接通」的说明

- **「toyTrimPlugin 没有被 vite.config 引用」**：在旧 checkout 上成立；当前 main 的 `vite.config.ts` 同时引用了 `toyTrimPlugin` 和 `toySdkPlugin`，`plugins` 里是
  `...(toyBuild ? [toyTrimPlugin(__dirname), toySdkPlugin()] : [])`。
  核对命令：
  ```bash
  grep -n "toyTrimPlugin\|toySdkPlugin\|FOLIA_TOY" vite.config.ts
  ```
- **「package.json 里没有 toy 脚本」**：以前确实没有，现在有 `"build:toy": "node dev/build/buildToy.mjs"`。
- **「没有 toy.html / toy 专用 entry」**：设计如此，理由见 2.1。
- **「dist-toy、dist-toy-trimmed、dist-toy-no-ponder 的生成命令不在仓库」**：这些都是构建输出，已加进 `.gitignore`。以后统一用 `npm run build:toy`，输出 `dist-toy/` 和 `toy-folia.zip`；其他历史目录不再作为交付物。

---

## 3. 构建时到底改了什么

### 3.1 `FOLIA_TOY=true`

`vite.config.ts` 里会做四件事：

1. 挂 `toyTrimPlugin`；
2. 挂 `toySdkPlugin`；
3. 不挂 `icuFoliaDataPlugin`（Toy 不带 ICU 中文数据）；
4. `FOLIA_PWA=off` 时不挂 `VitePWA`。

### 3.2 `toyTrimPlugin` 裁掉什么

`dev/build/toyTrimPlugin.mjs` 用 `enforce: 'pre'` 在代码转换前替换：

| 目标 | 处理 |
| --- | --- |
| `src/components/visualizer/registry.tsx` | 把 `'./*/entry.tsx'` 改成 `['./*/entry.tsx', '!./pendolo/entry.tsx']`，不打包 Pendolo 时钟可视化 |
| `src/types/visualizerModes.ts` | 从内置可视化列表里删掉 `'pendolo'` |
| `src/utils/lyrics/icuFolia/index.ts` | 换成空实现（`loadIcuFolia` 返回 false 等），运行时分词退回非 ICU 路径 |
| `src/components/ponder/PagePonderTouchButton.tsx`、`PonderHintCapsule.tsx` | 换成空组件 |

这些替换都带「目标字符串不存在就抛错」的检查：上游改了注册表或模式列表的写法时，Toy 构建会直接失败，而不是悄悄产出一个没裁剪的包。

### 3.3 `toySdkPlugin`

只在 Toy 构建把下面这行插到 `</head>` 前：

```html
<script src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>
```

它加载后把 SDK 实例挂到 `window.toy`。桌面版和普通网页构建不加载它。

运行时：

- `src/services/toySdk.ts` 调 `toy.setContainerMode({ immersive: true/false })`；
- `src/hooks/useToyImmersiveStage.ts` 监听 `useAppViewStore` 的 `view`：变成 `player` 时开沉浸全屏，离开时恢复；
- 普通浏览器没有 `window.toy`，调用是 no-op；端外 Web 调容器能力会被 SDK 拒绝，同样只是无操作。

### 3.4 相对路径

`normalizeWebBase('./')` 把 Vite `base` 设成 `./`，所以产物里是 `./assets/...`、`./mods/<id>/client.js`。Toy 的托管路径带 `/toy/<slug>/` 前缀，绝对路径会白屏。

### 3.5 不带 PWA

Toy 里 Service Worker 只会让发版后看到旧缓存，而且没有离线需求。`FOLIA_PWA=off` 后产物里没有 `sw.js`，也没有 manifest 注册。

---

## 4. 构建命令

### 4.1 推荐：仓库脚本

```bash
npm ci
npm run build:toy
```

脚本 `dev/build/buildToy.mjs` 会：

1. 设 `FOLIA_TOY=true`、`FOLIA_BASE_PATH=./`、`FOLIA_PWA=off`、`FOLIA_NEBBIA_STROKES=off`；
2. 执行 `vite build --outDir dist-toy --emptyOutDir`；
3. 检查产物（第 5 节）；
4. 把 `dist-toy/` 打成 `toy-folia.zip`（zip 内路径用 `/`，`index.html` 在根）。

### 4.2 手敲等价命令

PowerShell：

```powershell
$env:FOLIA_TOY='true'
$env:FOLIA_BASE_PATH='./'
$env:FOLIA_PWA='off'
$env:FOLIA_NEBBIA_STROKES='off'
npx vite build --outDir dist-toy --emptyOutDir
```

bash：

```bash
FOLIA_TOY=true FOLIA_BASE_PATH=./ FOLIA_PWA=off FOLIA_NEBBIA_STROKES=off \
  npx vite build --outDir dist-toy --emptyOutDir
```

打完包后需要自己 zip（见第 6 节）。

### 4.3 环境变量

| 变量 | 值 | 作用 |
| --- | --- | --- |
| `FOLIA_TOY` | `true` | 进入 Toy 构建模式（裁剪 + SDK + 不挂 ICU 插件） |
| `FOLIA_BASE_PATH` | `./` | 相对路径；Toy 必须 |
| `FOLIA_PWA` | `off` | 不生成 Service Worker / manifest |
| `FOLIA_NEBBIA_STROKES` | `off` | 跳过构建时下载笔顺数据（Toy 不依赖；不设也只是多一次下载尝试） |

### 4.4 不要用的命令

| 命令 | 为什么不行 |
| --- | --- |
| `npm run build` | 会先跑 `build:vercel-api`，且默认 `base=/`、带 PWA，资源是绝对路径 |
| `vite build`（不带 `FOLIA_TOY`） | 不裁剪、不注入 SDK、带 ICU 数据、带 PWA |
| `npm run dev` | 开发服务器，不是 Toy 产物 |

---

## 5. 产物要求（脚本会检查）

- `dist-toy/index.html` 存在，且**解压后 ≤ 1 MB**（Toy 平台硬限制，超了提交会被拒）；
- 资源引用是 `./assets/...` 这种相对路径；
- 不包含 `sw.js`；
- 包含 Toy SDK 的 `<script src="//s1.hdslb.com/bfs/seed/toy/app/toy-sdk.js">`；
- `dist-toy/mods/<id>/client.js` 都在（当前 40 个内置模组）；
- zip 根目录直接是 `index.html`，不要再套一层 `dist-toy/` 目录；
- zip 内路径用 `/`，不要出现反斜杠。

---

## 6. 打包（手动时）

脚本已经代劳。手动打包时只要保证：

1. 工作目录是 `dist-toy/` 的内容，zip 根下直接是 `index.html`；
2. 路径分隔符是 `/`；
3. 输出建议叫 `toy-folia.zip`（仓库根目录，已被 `.gitignore` 忽略）。

PowerShell 示例：

```powershell
Compress-Archive -Path dist-toy\* -DestinationPath toy-folia.zip -Force
```

`Compress-Archive` 在 Windows 上生成的条目名是 `/`，可以用；但脚本自带的打包是确定的排序和压缩，推荐直接用 `npm run build:toy` 产出的 zip。

---

## 7. 本地验证

### 7.1 起一个静态服务

```bash
npx vite preview --outDir dist-toy --port 4173
# 或
python -m http.server 4173 -d dist-toy
```

打开 `http://127.0.0.1:4173/`。

### 7.2 检查清单

1. 首页能渲染（不是白屏、不是 404）；
2. 控制台出现 `[WebMods] 40 mods, 38 visualizer modes`（数字随内置模组增减而变）；
3. 设置 → 高级 → 模组 里有内置模组列表；
4. 播放页进入歌词可视化舞台时，Toy App 内会变沉浸全屏；普通浏览器没有 `window.toy`，不会全屏，这是预期；
5. 网络里 `./mods/<id>/client.js` 全部 200，没有 `.mjs` 请求；
6. `index.html`、`assets/` 的请求路径都是相对当前页面。

### 7.3 桌面浏览器和 Toy App 的差别

| 能力 | 普通浏览器 | B站 App 内 |
| --- | --- | --- |
| `window.toy` | 不存在或端外不支持 | 存在 |
| 沉浸全屏 | 无操作 | `setContainerMode({ immersive: true })` |
| 页面来源 | 本地/任意静态服务 | 跨域 iframe（`www.bilibilitoy.com`） |

跨域 iframe 的沙箱和权限由 Toy 壳控制；页面侧不需要也不能自己申请。

---

## 8. 提交到 Toy

前置：本机装了 `toy` CLI，并 `toy login` 过。

```bash
toy update <toy-id> ./toy-folia.zip --json
```

拿到 `preview_url`，确认页面没问题后，用同样的参数加 `--yes` 提交审核：

```bash
toy update <toy-id> ./toy-folia.zip --json --yes
```

要点：

- 带包体更新**先预览、再确认提交**；`--json` 下不会交互确认，提交必须显式 `--yes`；
- 提交会进入 `auditing`，审核通过后线上才换版本；
- 预览页在未登录 B 站时会显示「先登录再来体验」，这是平台行为；
- 桌面浏览器里预览不会触发沉浸全屏，要验证全屏得在 B 站 App 内打开。

---

## 9. 常见问题

**构建报 `[Toy] Visualizer registry glob changed` / `[Toy] Builtin visualizer list changed`**

上游改了 `src/components/visualizer/registry.tsx` 的 glob 写法或 `src/types/visualizerModes.ts` 的内置模式列表。改 `dev/build/toyTrimPlugin.mjs` 里对应的匹配字符串，不要绕过检查。

**`index.html` 超过 1 MB**

不要让构建把大资源内联进 HTML；检查是否意外的 base64/内联字体或数据。Toy 平台限制入口解压后 ≤ 1 MB。

**页面白屏、资源 404**

检查 `FOLIA_BASE_PATH` 是不是 `./`；用 `grep 'src="./assets/' dist-toy/index.html` 确认。

**发版后还是旧页面**

确认没有 `sw.js`（`test ! -f dist-toy/sw.js`），并确认 `FOLIA_PWA=off`。

**模组不加载**

站点只认 `.js`：模组目录里的 `.mjs` 要改成 `.js`，`mod.json` 的 `client` 字段要写 `client.js`，文件内部的 `.mjs` 引用也要替换。仓库当前内置模组都满足这一点。

**`npm run dev` 时改了文件，Vite watcher 报 EBUSY**

这出现在用某些编辑器/工具写临时文件时，和构建链路无关；重开 dev server 即可，`npm run build:toy` 不受影响。

---

## 10. 命令速查

```bash
# 安装依赖
npm ci

# 产出 Toy 包（dist-toy/ + toy-folia.zip）
npm run build:toy

# 本地静态预览
npx vite preview --outDir dist-toy --port 4173

# 提交 Toy（先预览）
toy update <toy-id> ./toy-folia.zip --json

# 提交 Toy（确认后）
toy update <toy-id> ./toy-folia.zip --json --yes
```

相关文件：

- `vite.config.ts`：`toyBuild`、`normalizeWebBase`、`toySdkPlugin`
- `dev/build/toyTrimPlugin.mjs`：Toy 裁剪
- `dev/build/buildToy.mjs`：`npm run build:toy`
- `src/services/toySdk.ts`、`src/hooks/useToyImmersiveStage.ts`：Toy 容器与沉浸全屏
- `public/`：`runtime-config.js`、`CNAME` 等随包发布的静态文件
