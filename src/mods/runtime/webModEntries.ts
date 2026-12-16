// src/mods/runtime/webModEntries.ts
// 随站点发布的内置模组清单（只注册歌词动画和背景的模组），来源见 MODS.md。
// 改这个文件时也把 public/mods/<id>/ 一起带上。

export type WebModEntry = {
    id: string;
    name: string;
    version: string;
    author: string;
    description: string;
    permissions: string[];
    experimental: string[];
    origin: 'market' | 'local';
};

export const WEB_MOD_ENTRIES: readonly WebModEntry[] = [
    {
        "id": "visualizer52hz",
        "name": "52Hz",
        "version": "1.0.1",
        "author": "Folia Mod Samples",
        "description": "PixiJS 歌词动画：当前句整句出现并逐字点亮，每个节拍从字形轮廓外发出一圈年轮，响度决定粗细与亮度；纯音乐时从随机髓心生长。演示 visualizers + settings + ctx.audio（Folium 1.2）+ 思索教程（ponder.targets），以及模组自带第三方库（vendor/pixi.min.js）。",
        "permissions": [],
        "experimental": [
            "ponder.targets"
        ],
        "origin": "market"
    },
    {
        "id": "miside-drop",
        "name": "MiSide 立体掉落歌词",
        "version": "2.5.3",
        "author": "baiyangmuzz",
        "description": "MiSide 风格歌词动画：打字机逐字浮现，整句说完后整行坠落到地面，停留后淡出。带灰阶立体挤出、重力与触地反弹。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "wave-light",
        "name": "动感波光",
        "version": "1.6.0",
        "author": "pomepii",
        "description": "一个歌词动画模式：选中后播放页面变成一片随封面主色呼吸的「波光」——左右两侧各有一组像喇叭声波一样放大缩小、缓缓转动的同心圆波纹，颜色取自当前歌曲封面的主色；歌词与背后的超大水印共同居中，水印取当前句里最有分量的那个词（词越长、唱得越久权重越高，与内置 sonnet 排版同一套打分），外语歌的翻译显示在歌词正下方。参考 QQ 音乐的动感波光播放页；不选中则完全不出现，不影响其他模式。已适配 Folia 0.8.0（Folium 1.10），最低宿主版本 0.8.0。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "cinerama",
        "name": "巨幕歌词动画",
        "version": "1.0.0",
        "author": "tumuyan",
        "description": "巨幕歌词动画：包含大字报、跑马灯带、斜切丝带等歌词效果，像LED大屏一样呈现歌词。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "lizi-imessage-504",
        "name": "已发送 · iMessage 歌词",
        "version": "1.0.0",
        "author": "LIZI",
        "description": "LIZI 形态 504「已发送」：歌词变成 iMessage 聊天，逐字点亮、气泡上浮、灵动岛与语音条随音乐起伏，并带八机位自动运镜。纯渲染端歌词动画，无权限。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "room",
        "name": "房间",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "薄荷绿纵深隧道歌词页：透视地毯、流星与光点、逐词在空间里浮现，支持关键词着色。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "wenflash",
        "name": "文闪",
        "version": "2.0.1",
        "author": "furry-maimai-fork",
        "description": "与 Zilux2 同一套渲染引擎的「文闪」：整句链式排版、镜头跟唱、入场闪烁与纯色块/镂空、湿墨与印刷滤镜；Zilux2 文闪设置面板的参数全部搬入。背景默认半透明（露出宿主背景，保留黑边与镜头），可切完全透明；黑边可单独开关。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "stardrift",
        "name": "星潮·银河 Stardrift",
        "version": "1.39.0",
        "author": "w0w1w2",
        "description": "全屏歌词动画（星潮·银河）：背景星海随机更替，流星不时划过；正在读的字会亮起柔和的透明光圈罩住它（可开关，深浅、大小可调），歌词字在屏幕随机位置放大呈现，唱完后停留再缩小淡出。「英文不亮圈」让英文字母与数字不显示光圈（中文照常）；「屏蔽标点」让标点符号既不显示、也不亮圈。可调流星数量、星星与流星大小、字缩放与停留时间。纯渲染端模组，无需权限，支持播放、预览与透明导出。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "sweet-lyrics",
        "name": "甜甜歌词",
        "version": "2.4.0",
        "author": "WJK",
        "description": "甜歌 / 情歌专用的全屏歌词动画：呆萌手写体整句显示，字体发光轻、轮廓清楚；每句随机抽一种入场动画（渐显、溶解、打字机、飞入、擦开、缩放、撞击、旋入、弹跳、光晕、波浪，共 11 种）；正在唱的字放大到 1.3 倍并轻微跳动，上方一颗五角星整句常驻、跟着唱到的字移动，周围不断冒出大小不一的小星星拖尾，落后自然淡出，整句唱完才收起；未唱的字为灰色；大爱心从画面中心向外扩散、由小变大后像水泡一样炸开，另有低饱和淡色爱心层；舞台灯光每 5 秒换一组颜色（玫瑰、紫罗兰、冰蓝、青绿、琥珀），背景随灯色渐变、未照区域压暗，聚光灯随音频低频重音闪烁并左右摇摆；花朵、小爱心、四角星、圆片与气泡漂浮，涂鸦爱心随歌词展开。纯渲染端模组，不联网、不读写文件，无权限需求。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "blank",
        "name": "空白 Blank",
        "version": "1.0.2",
        "author": "furry-maimai-fork",
        "description": "什么都不画的歌词样式：不渲染任何歌词元素，只保留宿主的背景/视频层（净屏）。给只想看画面的人，也是模式列表的兜底项。纯渲染端，无权限。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "particles3d",
        "name": "粒子 Particles",
        "version": "2.1.0",
        "author": "furry-maimai-fork",
        "description": "封面粒子舞台背景（自 Folia 社区版 particles 像素级移植，上游 Mineradio）：封面铺成粒子网格、随频段呼吸，形态按歌挑（丝绸/滚筒/星球/唱片），涟漪随低频扩散、鼓点爆裂，封面亮度作景深，发光强度可调（默认调低一档）；轨道相机拖动转视角、双指缩放、双击回正，陀螺仪视差（默认关）。three 随包 vendor。纯渲染端，无权限。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "sonic-bg",
        "name": "音域回响 Sonic Resonance",
        "version": "2.1.4",
        "author": "furry-maimai-fork",
        "description": "音域回响三维背景（默认从上方斜俯视）（自 Folia 社区版 sonic 像素级移植，上游 Mineradio sonic-topography）：发光柱地形由 8 频段驱动，低频涟漪扩散、漂浮方块随脉冲呼吸，配色跟随主题；轨道相机拖动转视角、双指缩放、双击回正，陀螺仪视差（默认关）。调参：密度/幅度/范围/垂直/景深/发光/平滑/锐利，以及默认镜头俯角/水平角。three 随包 vendor。纯渲染端，无权限。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "vinyl-disc",
        "name": "黑胶唱片",
        "version": "1.8.0",
        "author": "pomepii",
        "description": "一个歌词动画模式：选中后播放界面出现黑胶唱片——当前歌曲的封面作碟心，播放时唱片旋转、唱臂落下，暂停时唱臂抬起、唱片停转，歌词在唱片旁排布。参考 QQ 音乐 / 网易云音乐的黑胶效果；不选中则完全不出现，不影响其他模式。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "visualizer-prompt",
        "name": "提示词",
        "version": "1.0.12",
        "author": "baixiao",
        "description": "「提示词」歌词样式：一句一个小窗，逐词打字并划下划线，唱到的词带残影飞出，镜头跟着推近、横移。渲染沿用主程序的 Pixi 运行时，装进独立页面，由 Folia 推歌词、主题与时间。歌词字体可在模组设置选本机文件；衬线兜底取自 cdn.jsdmirror.cn。",
        "permissions": [
            "filesystem.data"
        ],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "visualizer-jump",
        "name": "跳一跳歌词特效",
        "version": "1.2.0",
        "author": "tumuyan",
        "description": "一个仿跳一跳小游戏的歌词特效。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "iron-time",
        "name": "IronTime",
        "version": "1.0.0",
        "author": "voidkio",
        "description": "逐字歌词视觉：热控 / 火花 / 冲击 / 错落布局 / 三态弹簧 / 三级 clamp 字号。逐字时间取宿主 line.words；入场抛起恒定大小、到位锤击、逐字锈蚀碎裂掉落、双层冲击波与震屏；含 style 写入缓存、RGB LUT 预解析、拖尾去渐变等性能优化。原生 DOM + Canvas + 弹簧积分，无 React 依赖。",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "go-code-lyrics",
        "name": "Go Code Lyrics",
        "version": "1.2.4",
        "author": "Go Code Lyrics contributors",
        "description": "A cinematic Go editor that types along with Folia's lyric clock.",
        "permissions": [],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "kotonoha",
        "name": "言叶",
        "version": "0.1.5",
        "author": "2025Bigeye",
        "description": "三行联动歌词动画：罗马音 / 振り仮名 / 中文，逐词对齐并以动态光束相连。开发中（0.x），1.0.0 才是首个完整版本。",
        "permissions": ["net.fetch"],
        "experimental": [],
        "origin": "market"
    },
    {
        "id": "lizi-001-particles",
        "name": "LIZI 001 粒子歌词",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「粒子歌词」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-002-starfield",
        "name": "LIZI 002 星际歌词",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「星际歌词」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-010-embers",
        "name": "LIZI 010 余烬",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「余烬」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-031-cube",
        "name": "LIZI 031 CSS 立方体",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「CSS 立方体」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-067-etch",
        "name": "LIZI 067 电蚀刻痕",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「电蚀刻痕」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-083-frost",
        "name": "LIZI 083 霜花结晶",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「霜花结晶」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-099-bioluma",
        "name": "LIZI 099 生物荧光",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「生物荧光」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-510-blockwall",
        "name": "LIZI 510 积木字墙",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「积木字墙」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-542-thunderhead",
        "name": "LIZI 542 雷暴云砧",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「雷暴云砧」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-552-rainpavilion",
        "name": "LIZI 552 烟雨江南",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「烟雨江南」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-559-highway",
        "name": "LIZI 559 落日公路",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「落日公路」的 Folium 搬运版，保留形态自己的场景背景。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-561-popart",
        "name": "LIZI 561 波普网点",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「波普网点」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-563-arcade",
        "name": "LIZI 563 体素街机",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「体素街机」的 Folium 搬运版，保留形态自己的场景背景。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-582-tunnel",
        "name": "LIZI 582 隧道远光",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「隧道远光」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-604-noir",
        "name": "LIZI 604 黑色电影",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「黑色电影」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-614-portal",
        "name": "LIZI 614 非欧传送门",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「非欧传送门」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-617-underwater",
        "name": "LIZI 617 水底教室",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「水底教室」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-621-overpass",
        "name": "LIZI 621 末日高架",
        "version": "1.0.0",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「末日高架」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-628-paperflash",
        "name": "LIZI 628 纸页快闪",
        "version": "1.2.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 628「纸页快闪」的 Folium 搬运版（优化版）：保留正文报纸排版，中心词只比正文大一点；背景正文每 0.2 秒换一部分，帧率从约 1fps 提升到约 38fps。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-629-motionpath",
        "name": "LIZI 629 运动路径",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「运动路径」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "lizi-631-startrack",
        "name": "LIZI 631 星轨跟拍",
        "version": "1.0.1",
        "author": "furry-maimai-fork",
        "description": "LIZI 形态「星轨跟拍」的 Folium 搬运版，去掉黑底叠在宿主背景上。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "letterpress",
        "name": "活字印刷",
        "version": "1.1.9",
        "author": "furry-maimai-fork",
        "description": "从 Aria 的「活字」提取的 Folium 歌词样式：金属铅字字盘、字模飞印、A/B 双纸页、逐字上墨、巨物压印与 30 种版式。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "zichao",
        "name": "字潮 Word Tide",
        "version": "1.5.1",
        "author": "furry-maimai-fork",
        "description": "Muci 的「字潮」歌词样式：直接用它的排版与导演脚本和 16 种逐词构图，字体跟随宿主主题，配上热浪、色散、LUT、颗粒与虚焦；背景交给 Folia 自己的封面，模组保持透明。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    },
    {
        "id": "candy-flight",
        "name": "糖果飞行",
        "version": "1.3.1",
        "author": "furry-maimai-fork",
        "description": "Zilux2 的「糖果飞行」3D 歌词效果：糖衣立体字、分层糖果画面、失重漫游、糖果剧场、梦幻立体、纵深穿越与高空下坠；镜头路线、文字动效和完整设置全部搬入，支持五语言界面；新增透明背景模式，只留文字与译文框并露出 Folia 背景；配色可跟随 Folia 主题色并使用关键词着色。",
        "permissions": [],
        "experimental": [],
        "origin": "local"
    }
];
