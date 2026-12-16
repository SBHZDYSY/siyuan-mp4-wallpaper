const {Plugin, Setting, Dialog, Menu, confirm, showMessage} = require("siyuan");

const CONFIG_FILE = "config.json";
const EXT_RE = /\.mp4$/i;
const MAX_DEPTH = 4;
const MAX_FILES = 600;
const MAX_PLAYLIST = 2000;
const SCAN_YIELD_EVERY = 40;
const EXIST_CACHE_MS = 5000;
const SEARCH_DEBOUNCE_MS = 180;
const THUMB_MEMORY_LIMIT = 300;
const DIALOG_ALPHA_FLOOR = 0.55;
const FADE_IN_MS = 3000;
const FADE_OUT_MS = 3000;
const GLASS_BLUR_PX = 8;
const GLASS_ALPHA = 0.36;
const MAX_PLUGIN_PAGE_BG = 100;

const MIME_TYPES = {
    ".mp4": "video/mp4",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
};

const DEFAULTS = {
    enabled: true,
    showTopBar: true,
    thumbCache: true,
    cacheLimitMB: 20,
    lists: [],
    weDir: "",
    customDir: "",
    dirs: [],
    playlist: [],
    metaMap: {},
    file: "",
    paused: false,
    ratingFilter: ["everyone"],
    fit: "cover",
    flipX: false,
    positionX: 0.5,
    positionY: 0.5,
    zoom: 1,
    blur: 0,
    brightness: 1,
    contrast: 1,
    saturation: 1,
    quoteBlur: true,
    fixedHeaderMask: true,
    pluginPageBg: [],
    maskColor: "#000000",
    maskOpacity: 0.6,
    uiStrength: 0,
    uiStrengthLight: 0,
    uiStrengthDark: 0,
    dockOpacity: 0,
    muted: true,
    volume: 0,
    rate: 1,
    pauseOnBlur: false,
    pauseHidden: true,
    pauseOnBattery: false,
    startPaused: false,
    perfMonitor: false,
    fadeIn: true,
    sortByName: true,
};

const FALLBACK_I18N = {
    topBarTitle: "动态壁纸",
    panelTitle: "动态壁纸设置",
    current: "当前壁纸",
    none: "未选择",
    dirsLabel: "视频目录",
    dirsHint: "每行一个绝对路径，递归扫描最多 4 层，只识别 .mp4 文件",
    scan: "扫描目录",
    scanning: "正在扫描…",
    scanResult: "共找到 {0} 个视频",
    scanNone: "目录中没有找到 MP4 文件",
    scanTruncated: "（已达到 {0} 个上限，结果可能不完整）",
    badDirs: "无法访问：{0}",
    scanEmpty: "还没有扫描结果，先填写视频目录再扫描",
    inUse: "使用中",
    enable: "启用壁纸",
    enableHint: "关闭后保留全部设置，只是不再显示壁纸",
    showTopBar: "显示顶栏控件",
    showTopBarHint: "关闭后顶栏不再显示上一张/暂停/下一张/开关；设置仍可从插件列表齿轮进入",
    note: "说明",
    library: "视频列表",
    libraryTitle: "壁纸库",
    libraryOpen: "打开壁纸库",
    libraryButton: "壁纸库",
    cacheTitle: "缓存缩略图",
    cacheHint: "开启缓存快速预览，关闭后阅后即焚",
    cacheClear: "清理缓存",
    cacheCleared: "已清理缩略图缓存",
    cacheSize: "已缓存",
    cacheLimit: "上限",
    listNew: "新建一个自定义列表",
    listDelete: "删除列表",
    listDeleteConfirm: "确定删除列表「{0}」？",
    listUndo: "撤回",
    listEmpty: "该列表还没有壁纸",
    listNamePlaceholder: "列表名称",
    listNameEmpty: "名称不能为空",
    listAdded: "已加入「{0}」",
    menuAddTo: "添加到",
    menuRemove: "移出",
    listRemoved: "已从「{0}」移出",
    menuRegen: "重新生成预览图",
    menuClearOne: "清理该卡片缓存",
    menuReveal: "在资源管理器中打开",
    menuCopyPath: "复制文件路径",
    pathCopied: "已复制路径",
    revealFailed: "操作失败",
    ok: "确定",
    cancel: "取消",
    appearance: "外观",
    playback: "播放",
    fit: "填充方式",
    fitCover: "铺满并裁剪",
    fitContain: "完整显示",
    blur: "背景模糊",
    mask: "遮罩不透明度",
    maskColor: "遮罩颜色",
    ui: "界面透明强度",
    uiHint: "数值越大，面板越透明，越能透出壁纸",
    uiLight: "界面透明强度（亮色）",
    uiDark: "界面透明强度（暗色）",
    dockOpacity: "停靠栏不透明度",
    dockOpacityHint: "0% 完全透出壁纸，100% 完全不透明；用于对齐两侧停靠栏的灰度",
    ratingTitle: "内容分级",
    ratingHint: "读取壁纸目录里 project.json 的 contentrating；默认只显示全年龄，未分级的 MP4 需手动勾选",
    ratingEveryone: "全年龄",
    ratingPg13: "PG13",
    ratingMature: "成人 · R",
    ratingUnrated: "未分级",
    emptyByRating: "当前勾选的分级下没有壁纸",
    ratingLast: "至少保留一个分级，已回退为「全年龄」",
    secWallpaper: "壁纸",
    secFilter: "画面滤镜",
    secLayout: "构图与适配",
    secMask: "遮罩与透明",
    secPlayback: "视频播放",
    secSound: "声音",
    secPower: "节能",
    secPerf: "测试性能监控",
    secOther: "其他",
    secReset: "重置设置",
    weDirLabel: "wallpaper-engine 目录",
    weDirHint: "Wallpaper Engine 文件路径，每行一个；读取视频同目录的 project.json",
    weDirExample: "例：",
    weDirExamples: "D:\\SteamLibrary\\steamapps\\workshop\\content\\431960\nD:\\SteamLibrary\\steamapps\\common\\wallpaper_engine\\projects\\myprojects",
    customDirLabel: "自定义目录",
    customDirHint: "普通 MP4 目录，每行一个；该目录的文件统一归为「自定义」分级",
    searchLabel: "搜索",
    searchPlaceholder: "按标题或文件名搜索",
    sortByName: "按名称排序",
    brightness: "亮度",
    contrast: "对比度",
    saturation: "饱和度",
    quoteBlur: "引述块模糊",
    quoteBlurHint: "为引述块启用毛玻璃背景模糊",
    fixedHeaderMask: "表头固定时隐藏表头下列表",
    fixedHeaderMaskHint: "数据库表头吸顶固定时，把被表头盖住的列表行裁掉；关闭可省去滚动时的额外计算",
    pluginPageBg: "自定义其他插件文档页弹窗背景",
    pluginPageBgHint: "为其他插件打开的文档页里的弹窗/面板加一层毛玻璃背景模糊（与引述块模糊一致）；用 -关键词- 标记当前页标题关键词（如 -某个插件-日志 只用 -某个插件- 匹配，多个取第一个，其余文字仅作备注；未用 -关键词- 标记的项不生效）；括号里的内容忽略",
    pluginPageBgEdit: "自定义其他插件文档页弹窗背景",
    pluginPageBgEditItem: "编辑元素",
    pluginPageBgTitle: "自定义其他插件文档页弹窗背景",
    pluginPageBgAdd: "添加元素",
    pluginPageBgPlaceholder: "粘贴元素 HTML 或 CSS 选择器",
    pluginPageBgSelectorHint: "在开发者工具中右键目标元素 → 复制 → 复制元素（或复制 outerHTML），粘贴后会自动识别成选择器",
    pluginPageBgConfirm: "确认",
    pluginPageBgEmpty: "暂无自定义项，点右上角「+」添加",
    pluginPageBgEmptySelector: "选择器不能为空",
    pluginPageBgInvalid: "选择器无效，请检查 CSS 语法",
    pluginPageBgDuplicate: "该选择器已存在",
    pluginPageBgUnrecognized: "无法识别该元素或选择器，请检查粘贴内容",
    pluginPageBgLimit: "最多只能添加 {0} 项",
    pluginPageBgName: "自定义 {0}",
    pluginPageBgNamePlaceholder: "名称（用 -关键词- 标记页标题，其余为备注）",
    pluginPageBgDelete: "删除该项",
    pluginPageBgSave: "保存",
    pluginPageBgMatchCount: "已保存，当前匹配 {0} 个元素",
    pluginPageBgMatchNone: "已保存，但当前页面没有匹配到元素，请检查选择器",
    fitNone: "居中",
    fitFill: "拉伸",
    flipX: "水平翻转",
    positionX: "水平位置",
    positionY: "垂直位置",
    zoom: "缩放",
    pauseOnBlur: "离开聚焦时暂停",
    pauseOnBattery: "使用电池时暂停",
    startPaused: "重启后从暂停开始",
    perfEnable: "启用性能监控",
    fadeIn: "启动 / 关闭时淡入淡出",
    fadeInHint: "启用壁纸时淡入、关闭时淡出（仅透明度过渡，不做全屏模糊，降低启动时的 GPU 开销）",
    autoPlayBlocked: "壁纸未能自动播放，可能被系统自动播放策略阻断；点击顶栏控件可手动播放",
    winOnly: "仅支持 Windows",
    perfVideoFps: "壁纸帧率",
    perfFrameMs: "平均帧时间",
    perfUiFps: "界面帧率",
    resetValue: "重置",
    perfOverlay: "壁纸 {0} fps · {1} ms · 界面 {2} fps",
    emptySearch: "没有匹配的壁纸",
    ratingCustom: "自定义",
    muted: "静音",
    volume: "音量",
    rate: "播放速度",
    pauseHidden: "窗口最小化时暂停",
    pause: "暂停播放",
    resume: "继续播放",
    prev: "上一张",
    next: "下一张",
    toggleOn: "关闭壁纸",
    toggleOff: "开启壁纸",
    openSetting: "打开设置",
    rescan: "重新扫描目录",
    fileMissing: "上次使用的视频已不存在，壁纸已停用",
    onlyDesktop: "该插件仅支持思源桌面端",
    serveFailed: "无法启动本地视频服务，请检查系统限制",
    playFailed: "视频无法播放，可能是编码不受支持或文件已被移动",
    hint: "插件不会复制或移动视频文件，仅在本机通过 127.0.0.1 临时端口播放",
};

const BASE_CSS = `
html.mp4wp, html.mp4wp body { background-color: transparent !important; }
html.mp4wp #mp4wp-root { position: fixed; inset: 0; z-index: -1; overflow: hidden; background-color: #000; pointer-events: none; }
#mp4wp-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center center; transition: filter .2s ease, transform .2s ease; }
#mp4wp-mask { position: absolute; inset: 0; background-color: #000; opacity: .25; }

html.mp4wp .layout, html.mp4wp #layouts, html.mp4wp .layout__center, html.mp4wp .layout__panel,
html.mp4wp .layout-tab-container, html.mp4wp .layout-tab, html.mp4wp .layout-tab-bar,
html.mp4wp #editor, html.mp4wp #toolbar, html.mp4wp #status, html.mp4wp .status,
html.mp4wp .protyle, html.mp4wp .protyle-background, html.mp4wp .protyle-content,
html.mp4wp .protyle-wysiwyg, html.mp4wp .protyle-breadcrumb, html.mp4wp .protyle-title,
html.mp4wp #dockLeft, html.mp4wp #dockRight, html.mp4wp #dockBottom,
html.mp4wp .layout__dockl, html.mp4wp .layout__dockr, html.mp4wp .layout__dockb,
html.mp4wp .layout--win, html.mp4wp .layout--float,
html.mp4wp .dock, html.mp4wp .dock__item,
html.mp4wp .b3-list, html.mp4wp .b3-list--background,
html.mp4wp .sy__file, html.mp4wp .sy__outline, html.mp4wp .sy__backlink, html.mp4wp .sy__graph,
html.mp4wp .sy__bookmark, html.mp4wp .sy__tag, html.mp4wp .sy__inbox {
    background-color: transparent !important;
    background-image: none !important;
}
/* 兼容 Neo+ / 主题的阴影与磨砂玻璃，避免在壁纸上叠出灰雾 */
html.mp4wp #layouts, html.mp4wp #layouts *,
html.mp4wp #toolbar, html.mp4wp #toolbar *,
html.mp4wp #status, html.mp4wp #status * {
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
}
/* 壁纸模式下禁用全部毛玻璃（引述块模糊由下方规则以更高优先级单独开启），避免插件页面自带的 blur 每帧采样壁纸 */
html.mp4wp body *,
html.mp4wp body *::before,
html.mp4wp body *::after {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
}

html.mp4wp .layout__dockl *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video),
html.mp4wp .layout__dockr *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video),
html.mp4wp .layout__dockb *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video),
html.mp4wp #dockLeft *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video),
html.mp4wp #dockRight *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video),
html.mp4wp #dockBottom *:not(.dock__item):not(.b3-list-item):not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.code-block):not(img):not(video) { background-color: transparent !important; }
html.mp4wp .layout__center *:not(.b3-button):not(button):not(input):not(select):not(textarea):not(.b3-switch):not(.b3-slider):not(.b3-menu):not(.b3-dialog):not(.protyle-util):not(.code-block):not(.b3-list-item):not(img):not(video) { background-color: transparent !important; background-image: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
html.mp4wp #layouts .protyle-breadcrumb, html.mp4wp #layouts .protyle-breadcrumb * {
    background-color: transparent !important;
    background-image: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
}

.mp4wp-mini { display: flex; align-items: center; gap: 4px; width: auto !important; padding: 0 6px !important; }
.mp4wp-mini-btn { display: flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 4px; cursor: pointer; font-size: 10px; line-height: 1; color: var(--b3-theme-on-background); opacity: .8; user-select: none; }
.mp4wp-mini-svg { width: 16px; height: 16px; display: block; fill: currentColor; }
.mp4wp-mini-btn:hover { background-color: var(--b3-theme-surface); opacity: 1; }
.mp4wp-mini-btn--off { opacity: .35; }
`;

const PANEL_CSS = `
.mp4wp-hint { opacity: .6; font-size: 12px; line-height: 1.5; }
.mp4wp-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.mp4wp-status { font-size: 12px; opacity: .75; font-variant-numeric: tabular-nums; }
.mp4wp-range { display: flex; align-items: center; gap: 8px; width: clamp(240px, 30vw, 420px); max-width: 100%; }
.mp4wp-slider { flex: 1; accent-color: var(--b3-theme-primary); }
.mp4wp-value { min-width: 44px; text-align: right; font-variant-numeric: tabular-nums; font-size: 12px; color: var(--b3-theme-on-surface); }
.mp4wp-lib { width: 340px; max-height: 230px; overflow: auto; border: 1px solid var(--b3-border-color); border-radius: var(--b3-border-radius); background-color: var(--b3-theme-background); }
.mp4wp-item { display: flex; align-items: center; gap: 8px; padding: 6px 10px; cursor: pointer; border-bottom: 1px solid var(--b3-border-color); }
.mp4wp-item:last-child { border-bottom: none; }
.mp4wp-item:hover { background-color: var(--b3-list-hover); }
.mp4wp-item--on { color: var(--b3-theme-primary); font-weight: 600; }
.mp4wp-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp4wp-size { font-size: 12px; opacity: .6; white-space: nowrap; }
.mp4wp-empty { padding: 12px; font-size: 12px; opacity: .6; }
.mp4wp-group { position: sticky; top: 0; z-index: 1; padding: 6px 10px; font-size: 12px; font-weight: 600; opacity: .7; border-bottom: 1px solid var(--b3-border-color); background-color: var(--b3-theme-surface); }
.mp4wp-rating { display: flex; flex-wrap: wrap; gap: 6px; max-width: 360px; }
.mp4wp-rating__item { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border: 1px solid var(--b3-border-color); border-radius: 999px; font-size: 12px; line-height: 1.6; cursor: pointer; user-select: none; transition: border-color .15s ease, color .15s ease, background-color .15s ease; }
.mp4wp-rating__item:hover { border-color: var(--b3-theme-primary); color: var(--b3-theme-primary); }
.mp4wp-rating__item input { display: none; }
.mp4wp-rating__item:has(input:checked) { border-color: var(--b3-theme-primary); color: var(--b3-theme-primary); background-color: color-mix(in srgb, var(--b3-theme-primary) 12%, transparent); }
.mp4wp-perf { position: fixed; right: 12px; bottom: 12px; z-index: 9999; padding: 4px 8px; font-size: 12px; line-height: 1.4; color: var(--b3-theme-on-background); background-color: rgba(0, 0, 0, .5); border-radius: 4px; pointer-events: none; font-variant-numeric: tabular-nums; }
.mp4wp-reset { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-left: 2px; border-radius: 50%; cursor: pointer; font-size: 12px; line-height: 1; opacity: .4; user-select: none; transition: opacity .15s ease, background-color .15s ease; }
.mp4wp-reset:hover { opacity: 1; background-color: var(--b3-theme-surface); color: var(--b3-theme-primary); }
.mp4wp-danger { border-color: var(--b3-theme-error) !important; color: var(--b3-theme-error) !important; }
/* ===== 设置页布局规范：标签左对齐、控件右对齐、大分类用留白+标题竖线分隔，不使用横向分割线 ===== */
.b3-dialog__content:has(.mp4wp-sec-mark) { max-width: 95%; margin: 0 auto; padding: 16px 20px 24px; box-sizing: border-box; }
/* 每个设置项：两端对齐，标签在左、控件在右，所有控件右端落在同一条垂直线 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 38px; padding: 8px 2px; margin: 0; border: none; border-radius: 0; background-color: transparent; }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:hover { background-color: transparent; }
/* 多行控件顶部对齐，避免与单行标签基线错位 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(textarea),
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-lib),
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-examples) { align-items: flex-start; padding-top: 11px; }
/* 大分类标题：独占整行、靠左、加粗；与上一分类留 40px 空白作主要分隔，不画横向分割线 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-sec-mark) { display: block; min-height: 0; margin: 40px 2px 14px; padding: 0; border: none; }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-sec-mark):first-child { margin-top: 6px; }
/* 标题左侧主题色短竖线：纵向 accent 锚定分组，替代横向分割线 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-sec-mark) .b3-label__text { display: block; font-size: 14px; font-weight: 600; letter-spacing: .2px; color: var(--b3-theme-on-background); text-align: left; opacity: 1; padding-left: 10px; border-left: 3px solid var(--b3-theme-primary); }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-sec-mark) .b3-label__text::before { content: none; }
/* 普通设置项标签：靠左 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label .b3-label__text { font-size: 13.5px; text-align: left; }
/* 按钮：靠右排列，统一最小宽度 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label .b3-button { min-width: 96px; justify-content: center; }
/* 同类控件宽度随窗口伸缩（240–420px），右端对齐到同一垂直线 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label .b3-select,
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label textarea.b3-text-field,
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label input[type="search"] { width: clamp(240px, 30vw, 420px) !important; max-width: 100%; box-sizing: border-box; }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label .mp4wp-lib { width: clamp(240px, 30vw, 420px); }
.b3-dialog__content:has(.mp4wp-sec-mark) input[type="search"] { border-radius: var(--b3-border-radius); }
/* 内容分级：标题在上，按钮组在下方整行横排、不换行 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-rating) { flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 10px; padding-top: 10px; }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-rating) .b3-label__text { width: auto; }
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label .mp4wp-rating { width: 100%; max-width: none; flex-wrap: nowrap; justify-content: flex-start; gap: 8px; overflow-x: auto; }
/* 示例文字：靠左、等宽，宽度随窗口伸缩 */
.mp4wp-examples { display: flex; flex-direction: column; gap: 2px; width: clamp(240px, 30vw, 420px); max-width: 100%; white-space: normal; font-family: var(--b3-font-family-code, monospace); font-size: 12px; line-height: 1.6; text-align: left; }
.mp4wp-examples > div { word-break: break-all; }
/* 底部说明：左对齐灰字，不居中，与上方分类拉开 */
.b3-dialog__content:has(.mp4wp-sec-mark) .b3-label:has(.mp4wp-note) { display: block; min-height: 0; padding: 10px 2px 0; margin-top: 12px; }
.mp4wp-note { max-width: none; line-height: 1.6; text-align: left; }
.mp4wp-lib-dialog { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 12px; height: 100%; box-sizing: border-box; }
.mp4wp-lib-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.mp4wp-lib-toolbar input[type="search"] { flex: 1 1 200px; border-radius: 8px; }
.mp4wp-lib-grid { flex: 1; overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; align-content: start; padding-right: 4px; }
.mp4wp-card { border: 1px solid var(--b3-border-color); border-radius: 10px; overflow: hidden; cursor: pointer; background-color: var(--b3-theme-surface); transition: border-color .15s ease, transform .15s ease; }
.mp4wp-card:hover { border-color: var(--b3-theme-primary); transform: translateY(-1px); }
.mp4wp-card--on { border-color: var(--b3-theme-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--b3-theme-primary) 30%, transparent); }
.mp4wp-card__cover { aspect-ratio: 16 / 9; background-color: #0d0d0d; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.mp4wp-card__cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mp4wp-card__meta { padding: 6px 8px; display: flex; align-items: center; gap: 6px; }
.mp4wp-card__title { flex: 1; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp4wp-card__tag { font-size: 11px; opacity: .65; white-space: nowrap; }
.mp4wp-lib-dialog .mp4wp-empty { grid-column: 1 / -1; padding: 32px; text-align: center; }
.mp4wp-lib-dialog { height: auto; min-height: 0; }
.mp4wp-lib-grid { flex: 1 1 auto; min-height: 0; overflow-y: auto; grid-auto-rows: max-content; }
.mp4wp-card { display: flex; flex-direction: column; }
.mp4wp-card__cover { position: relative; width: 100%; height: 0; padding-bottom: 56.25%; aspect-ratio: auto; display: block; }
.mp4wp-card__cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.mp4wp-lib-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.mp4wp-lib-row .mp4wp-hint { flex: 1 1 220px; margin: 0; }
.mp4wp-lib-row .mp4wp-rating { width: 100%; gap: 8px 12px; }
.mp4wp-lib-row .mp4wp-rating__item { padding: 4px 12px; font-size: 13px; }
.mp4wp-lib-row input[type="search"] { flex: 1 1 260px; min-width: 0; border-radius: 8px; }
.mp4wp-lib-row .mp4wp-sort { flex: 0 0 auto; }
.mp4wp-lib-row .mp4wp-cache-switch { flex: 0 0 auto; }
.mp4wp-lib-row .mp4wp-rating .mp4wp-rating__item { flex: 1 1 0; justify-content: center; text-align: center; }
.mp4wp-lib-row .mp4wp-rating .mp4wp-sort { flex: 0 0 auto; }
.mp4wp-lib-row .mp4wp-rating .mp4wp-cache-switch { flex: 0 0 auto; }
.mp4wp-limit-wrap { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; opacity: .85; }
.mp4wp-limit { width: 64px; padding: 2px 6px; }
.mp4wp-lib-row .mp4wp-rating .mp4wp-rating__item { flex: 1 1 auto; min-width: max-content; white-space: nowrap; }
.mp4wp-lib-row .mp4wp-rating { max-width: none; }
.mp4wp-lists { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 6px; margin-left: auto; }
.mp4wp-list-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border: 1px solid var(--b3-border-color); border-radius: 999px; font-size: 12px; white-space: nowrap; background-color: var(--b3-theme-surface); }
.mp4wp-list-chip__x { cursor: pointer; opacity: .6; }
.mp4wp-list-chip__x:hover { opacity: 1; color: var(--b3-theme-error); }
.mp4wp-addlist { white-space: nowrap; }
.mp4wp-lists-row { justify-content: flex-start; }
.mp4wp-lists-row .mp4wp-list-chip { cursor: pointer; }
.mp4wp-list-chip--on { border-color: var(--b3-theme-primary); color: var(--b3-theme-primary); background-color: color-mix(in srgb, var(--b3-theme-primary) 12%, transparent); }
.mp4wp-undolist { flex: 0 0 auto; }
.mp4wp-list-chip { padding: 5px 14px; font-size: 13px; min-height: 26px; flex: 0 1 auto; }
.mp4wp-list-chip__x { padding: 0 2px; }
.mp4wp-volume-row { gap: 10px 18px; }
.mp4wp-lib-pair { display: flex; align-items: center; gap: 10px; flex: 1 1 0; min-width: 0; }
.mp4wp-lib-pair .mp4wp-range { flex: 1 1 120px; width: auto; min-width: 120px; max-width: 320px; }
.mp4wp-lib-pair .mp4wp-mask-group { margin-left: 0; flex-wrap: nowrap; }
.mp4wp-mask-group { display: inline-flex; align-items: center; gap: 8px; margin-left: auto; flex-wrap: wrap; }
.mp4wp-pagebg-dialog { display: flex; flex-direction: column; gap: 10px; width: 100%; min-height: 260px; max-height: 70vh; box-sizing: border-box; }
.mp4wp-pagebg-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mp4wp-pagebg-head__title { font-size: 13px; font-weight: 600; color: var(--b3-theme-on-background); }
.mp4wp-pagebg-add { min-width: 28px; width: 28px; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; line-height: 1; }
.mp4wp-pagebg-list { flex: 1 1 auto; min-height: 140px; max-height: 46vh; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1px solid var(--b3-border-color); border-radius: var(--b3-border-radius); }
.mp4wp-pagebg-empty { padding: 24px 8px; text-align: center; font-size: 12px; opacity: .6; }
.mp4wp-pagebg-row { display: flex; align-items: center; gap: 8px; }
.mp4wp-pagebg-row__name { flex: 1 1 auto; min-width: 0; height: 26px; padding: 2px 8px; font-size: 13px; }
.mp4wp-pagebg-row__edit { flex: 0 0 auto; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; cursor: pointer; font-size: 13px; line-height: 1; opacity: .55; user-select: none; }
.mp4wp-pagebg-row__edit:hover { opacity: 1; color: var(--b3-theme-primary); }
.mp4wp-pagebg-row__del { flex: 0 0 auto; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; cursor: pointer; font-size: 14px; line-height: 1; opacity: .55; user-select: none; }
.mp4wp-pagebg-row__del:hover { opacity: 1; color: var(--b3-theme-error); }
.mp4wp-pagebg-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.mp4wp-pagebg-add-dialog { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; }
.mp4wp-pagebg-add-dialog textarea.b3-text-field { width: 100%; box-sizing: border-box; min-height: 72px; }
`;

function nodeRequire(id) {
    try {
        const req = window.require;
        if (typeof req !== "function") {
            return null;
        }
        return req(id);
    } catch (e) {
        return null;
    }
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function num(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function parseColor(value) {
    const text = String(value || "").trim();
    if (!text) {
        return null;
    }
    if (text.startsWith("#")) {
        let hex = text.slice(1);
        if (hex.length === 3) {
            hex = hex.split("").map(c => c + c).join("");
        }
        if (hex.length !== 6) {
            return null;
        }
        const parsed = parseInt(hex, 16);
        if (isNaN(parsed)) {
            return null;
        }
        return [parsed >> 16 & 255, parsed >> 8 & 255, parsed & 255];
    }
    const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text);
    if (match) {
        return [Math.round(+match[1]), Math.round(+match[2]), Math.round(+match[3])];
    }
    return null;
}

function toRgba(rgb, alpha) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

function formatSize(bytes) {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size <= 0) {
        return "0 B";
    }
    const units = ["B", "KB", "MB", "GB"];
    let value = size;
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
        value /= 1024;
        index++;
    }
    return `${index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}

function basename(file) {
    const parts = String(file || "").split(/[\\/]/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "";
}

const RATING_TIERS = ["everyone", "pg13", "mature", "unrated", "custom"];
const RATING_LABELS = {
    everyone: "ratingEveryone",
    pg13: "ratingPg13",
    mature: "ratingMature",
    unrated: "ratingUnrated",
    custom: "ratingCustom",
};

function ratingOf(value) {
    const rating = typeof value === "string" ? value.trim() : "";
    if (!rating) {
        return "unrated";
    }
    if (/^(everyone|general|g)$/i.test(rating)) {
        return "everyone";
    }
    if (/^(pg13|pg-13|pg ?13|questionable)$/i.test(rating)) {
        return "pg13";
    }
    if (/^(mature|adult|adultonly|18\+|r18)$/i.test(rating)) {
        return "mature";
    }
    return "unrated";
}

function filterLibraryItems(files, allowed, query, sortByName) {
    const text = String(query || "").trim().toLowerCase();
    const visible = files.filter(item => {
        if (!allowed.has(item.rating || "unrated")) {
            return false;
        }
        if (!text) {
            return true;
        }
        return `${item.title || ""} ${item.name || ""}`.toLowerCase().includes(text);
    });
    if (sortByName) {
        visible.sort((a, b) => String(a.title || a.name).localeCompare(String(b.title || b.name), "zh-CN"));
    }
    return visible;
}

const MINI_ICONS = {
    prev: '<path d="M388.266667 512l149.333333 149.333333 59.733333-59.733333-89.6-89.6L597.333333 422.4l-59.733333-59.733333L388.266667 512zM853.333333 512c0-187.733333-153.6-341.333333-341.333333-341.333333s-341.333333 153.6-341.333333 341.333333 153.6 341.333333 341.333333 341.333333 341.333333-153.6 341.333333-341.333333z m-85.333333 0c0 140.8-115.2 256-256 256s-256-115.2-256-256 115.2-256 256-256 256 115.2 256 256z"/>',
    next: '<path d="M635.733333 512l-149.333333-149.333333L426.666667 422.4l89.6 89.6-89.6 89.6 59.733333 59.733333 149.333333-149.333333zM170.666667 512c0 187.733333 153.6 341.333333 341.333333 341.333333s341.333333-153.6 341.333333-341.333333-153.6-341.333333-341.333333-341.333333-341.333333 153.6-341.333333 341.333333z m85.333333 0c0-140.8 115.2-256 256-256s256 115.2 256 256-115.2 256-256 256-256-115.2-256-256z"/>',
    pause: '<path d="M512 853.333333c-187.733333 0-341.333333-153.6-341.333333-341.333333s153.6-341.333333 341.333333-341.333333 341.333333 153.6 341.333333 341.333333-153.6 341.333333-341.333333 341.333333z m0-85.333333c140.8 0 256-115.2 256-256s-115.2-256-256-256-256 115.2-256 256 115.2 256 256 256z m-42.666667-341.333333v170.666666H384v-170.666666h85.333333z m170.666667 0v170.666666h-85.333333v-170.666666h85.333333z"/>',
    play: '<path d="M512 853.333333c-187.733333 0-341.333333-153.6-341.333333-341.333333s153.6-341.333333 341.333333-341.333333 341.333333 153.6 341.333333 341.333333-153.6 341.333333-341.333333 341.333333z m0-85.333333c140.8 0 256-115.2 256-256s-115.2-256-256-256-256 115.2-256 256 115.2 256 256 256z m128-256l-213.333333 128V384l213.333333 128z"/>',
    close: '<path d="M512 853.333333c-187.733333 0-341.333333-153.6-341.333333-341.333333s153.6-341.333333 341.333333-341.333333 341.333333 153.6 341.333333 341.333333-153.6 341.333333-341.333333 341.333333z m0-85.333333c140.8 0 256-115.2 256-256s-115.2-256-256-256-256 115.2-256 256 115.2 256 256 256zM401.066667 341.333333l273.066666 273.066667-59.733333 59.733333L341.333333 401.066667 401.066667 341.333333z"/>',
    power: '<path d="M384 196.266667v93.866666c-76.8 42.666667-128 128-128 221.866667 0 140.8 115.2 256 256 256s256-115.2 256-256c0-93.866667-51.2-179.2-128-221.866667V196.266667c123.733333 51.2 213.333333 174.933333 213.333333 315.733333 0 187.733333-153.6 341.333333-341.333333 341.333333s-341.333333-153.6-341.333333-341.333333c0-145.066667 89.6-264.533333 213.333333-315.733333z m85.333333-25.6h85.333334v213.333333h-85.333334V170.666667z"/>',
    library: '<path d="M213.333333 426.666667h170.666667v170.666666H213.333333v-170.666666z m0-213.333334h170.666667v170.666667H213.333333V213.333333z m213.333334 0h170.666666v170.666667h-170.666666V213.333333z m0 213.333334h170.666666v170.666666h-170.666666v-170.666666z m213.333333-213.333334h170.666667v170.666667h-170.666667V213.333333z m0 213.333334h170.666667v170.666666h-170.666667v-170.666666z m0 213.333333h170.666667v170.666667h-170.666667v-170.666667z m-213.333333 0h170.666666v170.666667h-170.666666v-170.666667z m-213.333334 0h170.666667v170.666667H213.333333v-170.666667z"/>',
};

const MINI_VIEWBOX = {
    prev: "170.667 170.667 682.666 682.666",
    next: "170.667 170.667 682.666 682.666",
    pause: "170.667 170.667 682.666 682.666",
    play: "170.667 170.667 682.666 682.666",
    close: "170.667 170.667 682.666 682.666",
    power: "170.667 170.667 682.666 682.666",
    library: "213.333 213.333 576 576",
};

function createMiniIcon(name) {
    const wrap = document.createElement("div");
    const box = MINI_VIEWBOX[name] || "0 0 1024 1024";
    wrap.innerHTML = `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="mp4wp-mini-svg">${MINI_ICONS[name] || ""}</svg>`;
    return wrap.firstElementChild;
}

function pickTitle(value, fallback) {
    if (typeof value === "string" && value.trim()) {
        return value.trim();
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
        for (const key of ["default", "en", "en-US", "zh_CN", "zh-CN", "zh", "zh_TW"]) {
            const text = value[key];
            if (typeof text === "string" && text.trim()) {
                return text.trim();
            }
        }
        for (const text of Object.values(value)) {
            if (typeof text === "string" && text.trim()) {
                return text.trim();
            }
        }
    }
    return fallback;
}

function el(tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
        for (const [key, value] of Object.entries(props)) {
            if (key === "class") {
                node.className = String(value);
            } else if (key === "text") {
                node.textContent = String(value);
            } else if (key.startsWith("on") && typeof value === "function") {
                node.addEventListener(key.slice(2).toLowerCase(), value);
            } else if (value === false || value === null || value === undefined) {
                continue;
            } else if (value === true) {
                node.setAttribute(key, "");
            } else {
                node.setAttribute(key, String(value));
            }
        }
    }
    for (const child of children) {
        if (child === null || child === undefined || child === false) {
            continue;
        }
        node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
}

function toggle(checked, onChange) {
    const input = el("input", {class: "b3-switch", type: "checkbox"});
    input.checked = !!checked;
    input.addEventListener("change", () => onChange(input.checked));
    return input;
}

function slider(config) {
    const format = config.format || (value => String(value));
    const valueNode = el("span", {class: "mp4wp-value", text: format(config.value)});
    const input = el("input", {
        class: "b3-slider mp4wp-slider",
        type: "range",
        min: String(config.min),
        max: String(config.max),
        step: String(config.step),
    });
    input.value = String(config.value);
    const reset = el("span", {class: "mp4wp-reset", title: "重置", text: "↺"});
    reset.addEventListener("click", () => {
        if (typeof config.defaultValue !== "number") {
            return;
        }
        input.value = String(config.defaultValue);
        valueNode.textContent = format(config.defaultValue);
        config.onInput(config.defaultValue);
    });
    input.addEventListener("input", () => {
        const value = parseFloat(input.value);
        valueNode.textContent = format(value);
        config.onInput(value);
    });
    return el("div", {class: "mp4wp-range"}, input, valueNode, reset);
}

function normalizePageTitle(value) {
    return String(value || "")
        .replace(/\([^)]*\)/g, "")
        .replace(/（[^）]*）/g, "")
        .replace(/\s+/g, "")
        .trim()
        .toLowerCase();
}

function extractPageTitleKeyword(name) {
    const match = /-([^-]+)-/.exec(String(name || ""));
    if (!match) {
        return "";
    }
    return normalizePageTitle(match[1]);
}

function cleanCustomSelector(value) {
    const text = String(value || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 400);
    if (!text || /[{};]/.test(text)) {
        return "";
    }
    return text;
}

function isValidCustomSelector(selector) {
    try {
        document.querySelectorAll(selector);
        return true;
    } catch (e) {
        return false;
    }
}

function cssEscapeIdent(value) {
    const text = String(value || "");
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
        try {
            return CSS.escape(text);
        } catch (e) {
            // 忽略
        }
    }
    return text.replace(/[^a-zA-Z0-9_-]/g, ch => `\\${ch}`);
}

function classPriority(name) {
    const text = String(name || "");
    if (!text) {
        return -100;
    }
    let score = 0;
    if (/^(sph|b3|protyle|av|am|rm|sy|fn|sy__)[-_]?/i.test(text)) {
        score += 6;
    }
    if (/[-_]/.test(text)) {
        score += 2;
    }
    if (/(active|hover|focus|open|show|visible|hidden|selected|checked|disabled|expanded|collapsed)$/i.test(text)) {
        score -= 4;
    }
    if (["[", "]", ":", "(", ")", "!", ",", "/"].some(ch => text.includes(ch))) {
        score -= 8;
    }
    if (/^\d/.test(text)) {
        score -= 8;
    }
    if (/^[a-z0-9]+$/i.test(text) && text.length <= 12) {
        score -= 2;
    }
    return score;
}

function buildAutoSelector(target) {
    if (!target || !target.tagName) {
        return "";
    }
    const tag = target.tagName.toLowerCase();
    const esc = cssEscapeIdent;
    const liveCount = selector => {
        try {
            return document.querySelectorAll(selector).length;
        } catch (e) {
            return -1;
        }
    };
    const id = String((target.getAttribute && target.getAttribute("id")) || "").trim();
    if (id) {
        const sel = `#${esc(id)}`;
        if (liveCount(sel) === 1) {
            return sel;
        }
    }
    const classes = Array.from(target.classList || []).filter(Boolean);
    classes.sort((a, b) => classPriority(b) - classPriority(a));
    const top = classes.slice(0, 8);
    for (const cls of top) {
        const sel = `${tag}.${esc(cls)}`;
        if (liveCount(sel) === 1) {
            return sel;
        }
    }
    for (let i = 0; i < top.length; i++) {
        for (let j = i + 1; j < top.length; j++) {
            const two = `${tag}.${esc(top[i])}.${esc(top[j])}`;
            if (liveCount(two) === 1) {
                return two;
            }
            for (let k = j + 1; k < top.length; k++) {
                const three = `${two}.${esc(top[k])}`;
                if (liveCount(three) === 1) {
                    return three;
                }
            }
        }
    }
    for (const attr of ["data-type", "data-testid", "data-id", "data-node-id", "aria-label", "name", "role", "type"]) {
        const val = String((target.getAttribute && target.getAttribute(attr)) || "");
        if (val && val.length <= 80) {
            const sel = `${tag}[${attr}="${val.replace(/(["\\])/g, "\\$1")}"]`;
            if (liveCount(sel) === 1) {
                return sel;
            }
        }
    }
    if (liveCount(tag) === 1) {
        return tag;
    }
    if (top.length) {
        if (classPriority(top[0]) > 0) {
            return `${tag}.${esc(top[0])}`;
        }
        return `${tag}${top.slice(0, 2).map(cls => `.${esc(cls)}`).join("")}`;
    }
    return tag;
}

function parseSelectorInput(value) {
    const raw = String(value || "").trim();
    if (!raw) {
        return {selector: "", html: false};
    }
    if (!raw.startsWith("<")) {
        return {selector: cleanCustomSelector(raw), html: false};
    }
    try {
        const tpl = document.createElement("template");
        tpl.innerHTML = raw;
        const first = tpl.content ? tpl.content.firstElementChild : null;
        if (!first) {
            return {selector: "", html: true};
        }
        return {selector: cleanCustomSelector(buildAutoSelector(first)), html: true};
    } catch (e) {
        return {selector: "", html: true};
    }
}

function splitSelectorList(value) {
    const text = String(value || "");
    const parts = [];
    let depth = 0;
    let quote = "";
    let current = "";
    for (const ch of text) {
        if (quote) {
            current += ch;
            if (ch === quote) {
                quote = "";
            }
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            current += ch;
            continue;
        }
        if (ch === "(" || ch === "[") {
            depth += 1;
        } else if (ch === ")" || ch === "]") {
            depth = Math.max(0, depth - 1);
        }
        if (ch === "," && depth === 0) {
            const part = current.trim();
            if (part) {
                parts.push(part);
            }
            current = "";
            continue;
        }
        current += ch;
    }
    const tail = current.trim();
    if (tail) {
        parts.push(tail);
    }
    return parts;
}

async function scanVideos(weDirs, customDirs) {
    const fs = nodeRequire("fs");
    const path = nodeRequire("path");
    if (!fs || !path) {
        return {error: "noNode"};
    }
    const files = [];
    const seen = new Set();
    const metaCache = new Map();
    const metaPreviewCache = new Map();
    const yieldToUI = () => new Promise(resolve => setTimeout(resolve, 0));
    let processed = 0;
    const badDirs = [];
    let truncated = false;

    const loadMeta = dir => {
        let meta = null;
        try {
            const file = path.join(dir, "project.json");
            if (fs.existsSync(file)) {
                const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
                if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                    meta = {
                        title: pickTitle(parsed.title, ""),
                        rating: ratingOf(parsed.contentrating),
                        preview: typeof parsed.preview === "string" ? parsed.preview : "",
                    };
                }
            }
        } catch (e) {
            meta = null;
        }
        return meta;
    };

    const readProjectMeta = (dir, root) => {
        const chain = [];
        let cursor = dir;
        let meta = null;
        for (let depth = 0; depth < 1; depth++) {
            if (metaCache.has(cursor)) {
                meta = metaCache.get(cursor);
                break;
            }
            chain.push(cursor);
            meta = loadMeta(cursor);
            if (meta) {
                break;
            }
            const parent = path.dirname(cursor);
            if (!parent || parent === cursor) {
                break;
            }
            const rel = path.relative(root, parent);
            if (rel.startsWith("..") || path.isAbsolute(rel)) {
                break;
            }
            cursor = parent;
        }
        for (const item of chain) {
            metaCache.set(item, meta);
        }
        return meta;
    };

    const findPreview = (dir, root, meta, fallback) => {
        if (!meta || !meta.preview) {
            return fallback || "";
        }
        if (metaPreviewCache.has(dir)) {
            return metaPreviewCache.get(dir) || fallback || "";
        }
        let resolved = "";
        try {
            const candidate = path.resolve(dir, meta.preview);
            const rel = path.relative(root, candidate);
            if (!rel.startsWith("..") && !path.isAbsolute(rel) && fs.statSync(candidate).isFile()) {
                resolved = candidate;
            }
        } catch (e) {
            resolved = "";
        }
        metaPreviewCache.set(dir, resolved);
        return resolved || fallback || "";
    };

    const walk = async (dir, depth, root, source) => {
        if (files.length >= MAX_FILES) {
            truncated = true;
            return;
        }
        if (depth > MAX_DEPTH) {
            return;
        }
        let entries;
        try {
            entries = fs.readdirSync(dir, {withFileTypes: true});
        } catch (e) {
            return;
        }
        entries.sort((a, b) => String(a.name).localeCompare(String(b.name), "zh-CN"));
        const previewByExt = {};
        for (const entry of entries) {
            let isFile = false;
            try {
                isFile = entry.isFile();
            } catch (e) {
                isFile = false;
            }
            if (!isFile) {
                continue;
            }
            const match = /^preview\.(png|gif|jpe?g|webp)$/i.exec(String(entry.name || ""));
            if (match) {
                previewByExt[match[1].toLowerCase()] = path.join(dir, String(entry.name));
            }
        }
        const dirPreview = previewByExt.png || previewByExt.gif || previewByExt.jpg || previewByExt.jpeg || previewByExt.webp || "";
        for (const entry of entries) {
            if (files.length >= MAX_FILES) {
                truncated = true;
                return;
            }
            const name = String(entry.name || "");
            if (!name || name.startsWith(".")) {
                continue;
            }
            const full = path.join(dir, name);
            let isDir = false;
            let isFile = false;
            try {
                isDir = entry.isDirectory();
                isFile = entry.isFile();
                if (!isDir && !isFile) {
                    const stat = fs.statSync(full);
                    isDir = stat.isDirectory();
                    isFile = stat.isFile();
                }
            } catch (e) {
                continue;
            }
            if (isDir) {
                await walk(full, depth + 1, root, source);
                continue;
            }
            if (!isFile || !EXT_RE.test(name) || seen.has(full)) {
                continue;
            }
            seen.add(full);
            let size = 0;
            let mtime = 0;
            try {
                const stat = fs.statSync(full);
                size = stat.size;
                mtime = stat.mtimeMs;
            } catch (e) {
                continue;
            }
            if (source === "custom") {
                files.push({name, path: full, size, mtime, title: name, rating: "custom", preview: findPreview(path.dirname(full), root, null, dirPreview)});
            } else {
                const meta = readProjectMeta(path.dirname(full), root);
                const title = meta && meta.title ? meta.title : name;
                const rating = meta ? meta.rating : "unrated";
                files.push({name, path: full, size, mtime, title, rating, preview: findPreview(path.dirname(full), root, meta, dirPreview)});
            }
            processed += 1;
            if (processed % SCAN_YIELD_EVERY === 0) {
                await yieldToUI();
            }
        }
    };

    const roots = [
        {list: Array.isArray(weDirs) ? weDirs : [], source: "we"},
        {list: Array.isArray(customDirs) ? customDirs : [], source: "custom"},
    ];
    for (const root of roots) {
        for (const dir of root.list) {
            const abs = path.resolve(dir);
            let ok = false;
            try {
                ok = fs.statSync(abs).isDirectory();
            } catch (e) {
                ok = false;
            }
            if (ok) {
                await walk(abs, 0, abs, root.source);
            } else {
                badDirs.push(dir);
            }
        }
    }
    files.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    return {files, badDirs, truncated};
}

class MediaServer {
    constructor() {
        this.http = nodeRequire("http");
        this.fs = nodeRequire("fs");
        this.path = nodeRequire("path");
        this.crypto = nodeRequire("crypto");
        this.server = null;
        this.port = 0;
        this.secret = "";
        this.roots = new Map();
        this.tokens = new Map();
        this.starting = null;
    }

    get available() {
        return !!(this.http && this.fs && this.path);
    }

    randomHex(bytes) {
        try {
            if (this.crypto && typeof this.crypto.randomBytes === "function") {
                return String(this.crypto.randomBytes(bytes).toString("hex"));
            }
        } catch (e) {
            // 退化为随机串
        }
        let text = "";
        for (let i = 0; i < bytes * 2; i++) {
            text += Math.floor(Math.random() * 16).toString(16);
        }
        return text;
    }

    start() {
        if (!this.available) {
            return Promise.resolve(false);
        }
        if (this.server && this.port) {
            return Promise.resolve(true);
        }
        if (this.starting) {
            return this.starting;
        }
        this.starting = new Promise(resolve => {
            let settled = false;
            const done = ok => {
                if (!settled) {
                    settled = true;
                    resolve(ok);
                }
            };
            try {
                this.secret = this.randomHex(12);
                this.server = this.http.createServer((req, res) => this.handle(req, res));
                this.server.on("error", err => {
                    console.warn("[mp4wp] local server error", err);
                    this.stop();
                    done(false);
                });
                this.server.listen(0, "127.0.0.1", () => {
                    const address = this.server && this.server.address();
                    this.port = address && address.port ? address.port : 0;
                    if (!this.port) {
                        this.stop();
                    }
                    done(this.port > 0);
                });
            } catch (e) {
                console.warn("[mp4wp] local server start failed", e);
                this.stop();
                done(false);
            }
        }).then(ok => {
            this.starting = null;
            return ok;
        });
        return this.starting;
    }

    stop() {
        if (this.server) {
            try {
                this.server.close();
            } catch (e) {
                // 忽略关闭异常
            }
        }
        this.server = null;
        this.port = 0;
        this.roots.clear();
        this.tokens.clear();
        this.starting = null;
    }

    tokenFor(dir) {
        const root = this.path.resolve(dir);
        let token = this.tokens.get(root);
        if (!token) {
            token = this.randomHex(8);
            this.tokens.set(root, token);
            this.roots.set(token, root);
        }
        return token;
    }

    urlFor(file) {
        if (!this.port || !this.path) {
            return "";
        }
        const full = this.path.resolve(file);
        const dir = this.path.dirname(full);
        const token = this.tokenFor(dir);
        const relative = this.path.relative(dir, full).split(this.path.sep).map(encodeURIComponent).join("/");
        if (!relative) {
            return "";
        }
        return `http://127.0.0.1:${this.port}/${this.secret}/${token}/${relative}`;
    }

    handle(req, res) {
        try {
            const fs = this.fs;
            const path = this.path;
            if (!fs || !path) {
                res.writeHead(500).end();
                return;
            }
            if (req.method !== "GET" && req.method !== "HEAD") {
                res.writeHead(405).end();
                return;
            }
            const url = new URL(req.url || "/", `http://127.0.0.1:${this.port}`);
            const segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
            if (segments.length < 3 || segments[0] !== this.secret) {
                res.writeHead(404).end();
                return;
            }
            const root = this.roots.get(segments[1]);
            if (!root) {
                res.writeHead(404).end();
                return;
            }
            const target = path.resolve(root, segments.slice(2).join("/"));
            const relative = path.relative(root, target);
            if (relative.startsWith("..") || path.isAbsolute(relative)) {
                res.writeHead(403).end();
                return;
            }
            let stat;
            try {
                stat = fs.statSync(target);
            } catch (e) {
                res.writeHead(404).end();
                return;
            }
            if (!stat.isFile()) {
                res.writeHead(404).end();
                return;
            }
            const ext = path.extname(target).toLowerCase();
            const headers = {
                "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
                "Accept-Ranges": "bytes",
                "Cache-Control": "no-cache",
                "Access-Control-Allow-Origin": "*",
            };
            const rangeHeader = req.headers && req.headers.range;
            if (rangeHeader) {
                const match = /bytes=(\d*)-(\d*)/.exec(String(rangeHeader));
                let start = match && match[1] ? parseInt(match[1], 10) : 0;
                let end = match && match[2] ? parseInt(match[2], 10) : stat.size - 1;
                if (isNaN(start) || start < 0) {
                    start = 0;
                }
                if (isNaN(end) || end >= stat.size) {
                    end = stat.size - 1;
                }
                if (start > end) {
                    res.writeHead(416, {"Content-Range": `bytes */${stat.size}`}).end();
                    return;
                }
                headers["Content-Range"] = `bytes ${start}-${end}/${stat.size}`;
                headers["Content-Length"] = String(end - start + 1);
                res.writeHead(206, headers);
                if (req.method === "HEAD") {
                    res.end();
                    return;
                }
                fs.createReadStream(target, {start, end}).pipe(res);
                return;
            }
            headers["Content-Length"] = String(stat.size);
            res.writeHead(200, headers);
            if (req.method === "HEAD") {
                res.end();
                return;
            }
            fs.createReadStream(target).pipe(res);
        } catch (e) {
            console.warn("[mp4wp] serve failed", e);
            try {
                res.writeHead(500).end();
            } catch (err) {
                // 响应可能已结束
            }
        }
    }
}

class WallpaperLayer {
    constructor() {
        this.root = null;
        this.video = null;
        this.mask = null;
        this.styleEl = null;
        this.observer = null;
        this.cfg = null;
        this.onError = null;
        this.errorShownFor = "";
        this.themeCache = null;
        this.themeTimer = null;
        this.shown = false;
        this.fadeTimer = null;
        this.fadeRaf = 0;
        this.unmute = false;
        this.cssSig = "";
        this.cssTimer = 0;
        this.cssCfg = null;
        this.fixedMaskRows = new Set();
        this.fixedMaskRaf = 0;
        this.fixedMaskBound = false;
        this.fixedMaskHandler = null;
        this.tabWatchBound = false;
        this.tabBars = [];
        this.tabBarObserver = null;
        this.tabClickHandler = null;
        this.tabTitleRaf = 0;
    }

    mount() {
        if (this.root) {
            return;
        }
        this.styleEl = document.createElement("style");
        this.styleEl.id = "mp4wp-style";
        this.styleEl.textContent = BASE_CSS + PANEL_CSS;
        document.head.append(this.styleEl);

        const video = document.createElement("video");
        video.id = "mp4wp-video";
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = "auto";
        video.muted = true;
        video.addEventListener("error", () => {
            const src = video.getAttribute("src");
            if (!src || this.errorShownFor === src || typeof this.onError !== "function") {
                return;
            }
            this.errorShownFor = src;
            this.onError();
        });
        const mask = document.createElement("div");
        mask.id = "mp4wp-mask";
        const root = document.createElement("div");
        root.id = "mp4wp-root";
        root.style.display = "none";
        root.append(video, mask);
        document.documentElement.insertBefore(root, document.documentElement.firstChild);

        this.root = root;
        this.video = video;
        this.mask = mask;
        this.observer = new MutationObserver(() => {
            if (!this.cfg || !this.root || this.root.style.display === "none") {
                return;
            }
            if (this.themeTimer) {
                clearTimeout(this.themeTimer);
            }
            this.themeTimer = setTimeout(() => {
                this.themeTimer = null;
                if (this.cfg && this.root && this.root.style.display !== "none") {
                    this.themeCache = null;
                    this.rebuildCss(this.cfg);
                }
            }, 150);
        });
        this.observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-theme-mode", "data-light-theme", "data-dark-theme", "style"],
        });
    }

    themeKey() {
        const root = document.documentElement;
        return [
            root.getAttribute("data-theme-mode") || "",
            root.getAttribute("data-light-theme") || "",
            root.getAttribute("data-dark-theme") || "",
            root.getAttribute("style") || "",
        ].join("|");
    }

    readTheme() {
        const key = this.themeKey();
        if (this.themeCache && this.themeCache.key === key) {
            return this.themeCache.value;
        }
        const root = document.documentElement;
        const hadVars = root.classList.contains("mp4wp-vars");
        if (hadVars) {
            root.classList.remove("mp4wp-vars");
        }
        let rgb = null;
        let onRgb = null;
        try {
            const styles = getComputedStyle(root);
            rgb = parseColor(styles.getPropertyValue("--b3-theme-background"));
            onRgb = parseColor(styles.getPropertyValue("--b3-theme-on-background"));
            if (!rgb) {
                for (const name of ["--b3-theme-surface", "--b3-theme-background-light"]) {
                    rgb = parseColor(styles.getPropertyValue(name));
                    if (rgb) {
                        break;
                    }
                }
            }
        } catch (e) {
            rgb = null;
            onRgb = null;
        }
        if (hadVars) {
            root.classList.add("mp4wp-vars");
        }
        const luminance = onRgb ? 0.2126 * onRgb[0] + 0.7152 * onRgb[1] + 0.0722 * onRgb[2] : 0;
        const value = {
            rgb: rgb || [30, 30, 30],
            dark: luminance > 150,
        };
        this.themeCache = {key, value};
        return value;
    }

    readActiveTabTitle() {
        const selectors = [
            '.layout__wnd--active .layout-tab-bar [data-type="tab-header"].item--focus .item__text',
            '.layout__wnd--active .layout-tab-bar [data-type="tab-header"].item--focus',
            '.layout-tab-bar [data-type="tab-header"].item--focus .item__text',
            '.layout-tab-bar [data-type="tab-header"].item--focus',
        ];
        for (const selector of selectors) {
            const node = document.querySelector(selector);
            if (node) {
                const text = String(node.textContent || "").trim();
                if (text) {
                    return text;
                }
            }
        }
        return "";
    }

    bindTabBars() {
        if (!this.tabBarObserver) {
            return;
        }
        const bars = Array.from(document.querySelectorAll(".layout-tab-bar"));
        for (const bar of bars) {
            if (!this.tabBars.includes(bar)) {
                this.tabBars.push(bar);
                this.tabBarObserver.observe(bar, {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]});
            }
        }
        this.tabBars = this.tabBars.filter(bar => {
            if (bar.isConnected) {
                return true;
            }
            try {
                this.tabBarObserver.unobserve(bar);
            } catch (e) {
                // 忽略
            }
            return false;
        });
    }

    syncTabTitleClass() {
        const root = document.documentElement;
        for (const cls of Array.from(root.classList)) {
            if (cls.startsWith("mp4wp-pg-")) {
                root.classList.remove(cls);
            }
        }
        const title = normalizePageTitle(this.readActiveTabTitle());
        const list = this.cfg && Array.isArray(this.cfg.pluginPageBg) ? this.cfg.pluginPageBg : [];
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const keyword = extractPageTitleKeyword(item && item.name);
            if (!keyword) {
                continue;
            }
            if (title && title.includes(keyword)) {
                root.classList.add(`mp4wp-pg-${i}`);
            }
        }
    }

    scheduleTabTitleSync() {
        if (!this.tabWatchBound || this.tabTitleRaf) {
            return;
        }
        this.tabTitleRaf = requestAnimationFrame(() => {
            this.tabTitleRaf = 0;
            if (this.tabWatchBound) {
                this.bindTabBars();
                this.syncTabTitleClass();
            }
        });
    }

    startTabWatch() {
        if (this.tabWatchBound) {
            this.scheduleTabTitleSync();
            return;
        }
        this.tabWatchBound = true;
        this.tabBars = [];
        this.tabBarObserver = new MutationObserver(() => this.scheduleTabTitleSync());
        this.tabClickHandler = event => {
            if (event.type === "keydown" && !event.ctrlKey && !event.metaKey) {
                return;
            }
            this.scheduleTabTitleSync();
        };
        document.addEventListener("click", this.tabClickHandler, true);
        document.addEventListener("keydown", this.tabClickHandler, true);
        this.bindTabBars();
        this.syncTabTitleClass();
    }

    stopTabWatch() {
        if (!this.tabWatchBound) {
            return;
        }
        this.tabWatchBound = false;
        if (this.tabBarObserver) {
            this.tabBarObserver.disconnect();
            this.tabBarObserver = null;
        }
        if (this.tabClickHandler) {
            document.removeEventListener("click", this.tabClickHandler, true);
            document.removeEventListener("keydown", this.tabClickHandler, true);
            this.tabClickHandler = null;
        }
        if (this.tabTitleRaf) {
            cancelAnimationFrame(this.tabTitleRaf);
            this.tabTitleRaf = 0;
        }
        this.tabBars = [];
        for (const cls of Array.from(document.documentElement.classList)) {
            if (cls.startsWith("mp4wp-pg-")) {
                document.documentElement.classList.remove(cls);
            }
        }
    }

    startFixedMask() {
        if (this.fixedMaskBound) {
            return;
        }
        this.fixedMaskBound = true;
        this.fixedMaskHandler = () => this.scheduleFixedMask();
        document.addEventListener("scroll", this.fixedMaskHandler, {capture: true, passive: true});
        window.addEventListener("resize", this.fixedMaskHandler, {passive: true});
        this.scheduleFixedMask();
    }

    stopFixedMask() {
        if (!this.fixedMaskBound) {
            return;
        }
        this.fixedMaskBound = false;
        document.removeEventListener("scroll", this.fixedMaskHandler, true);
        window.removeEventListener("resize", this.fixedMaskHandler);
        this.fixedMaskHandler = null;
        if (this.fixedMaskRaf) {
            cancelAnimationFrame(this.fixedMaskRaf);
            this.fixedMaskRaf = 0;
        }
        this.clearFixedMask();
    }

    scheduleFixedMask() {
        if (!this.fixedMaskBound || this.fixedMaskRaf) {
            return;
        }
        this.fixedMaskRaf = requestAnimationFrame(() => {
            this.fixedMaskRaf = 0;
            if (this.fixedMaskBound) {
                this.syncFixedMask();
            }
        });
    }

    clearFixedMask() {
        if (!this.fixedMaskRows) {
            return;
        }
        for (const row of this.fixedMaskRows) {
            if (row.style) {
                row.style.removeProperty("clip-path");
            }
        }
        this.fixedMaskRows.clear();
    }

    syncFixedMask() {
        const active = new Set();
        const containers = document.querySelectorAll(".layout__center .av__container");
        if (!containers.length) {
            if (this.fixedMaskRows.size) {
                this.clearFixedMask();
            }
            return;
        }
        for (const container of containers) {
            const views = container.querySelector(".av__views--fixed");
            const head = container.querySelector(".av__row--header--fixed");
            if (!views && !head) {
                continue;
            }
            let top = Infinity;
            let bottom = -Infinity;
            for (const el of [views, head]) {
                if (!el) {
                    continue;
                }
                const rect = el.getBoundingClientRect();
                if (rect.height > 0) {
                    top = Math.min(top, rect.top);
                    bottom = Math.max(bottom, rect.bottom);
                }
            }
            if (!isFinite(top) || bottom <= top) {
                continue;
            }
            const rows = container.querySelectorAll(".av__scroll .av__row:not(.av__row--header)");
            for (const row of rows) {
                const rect = row.getBoundingClientRect();
                if (rect.height <= 0 || rect.bottom <= top) {
                    continue;
                }
                if (rect.top >= bottom) {
                    if (this.fixedMaskRows.delete(row)) {
                        row.style.removeProperty("clip-path");
                    }
                    continue;
                }
                const clip = Math.min(rect.height, Math.max(0, bottom - rect.top));
                row.style.clipPath = `inset(${Math.ceil(clip)}px 0 0 0)`;
                this.fixedMaskRows.add(row);
                active.add(row);
            }
        }
        for (const row of Array.from(this.fixedMaskRows)) {
            if (!active.has(row)) {
                row.style.removeProperty("clip-path");
                this.fixedMaskRows.delete(row);
            }
        }
    }

    rebuildCss(cfg) {
        if (!this.styleEl) {
            return;
        }
        const theme = this.readTheme();
        const strength = clamp(num(theme.dark ? cfg.uiStrengthDark : cfg.uiStrengthLight, 0.5), 0, 1);
        const rgb = theme.rgb;
        const alpha = strength <= 0 ? 1 : clamp(1 - strength, 0, 1);
        const dialogAlpha = Math.max(DIALOG_ALPHA_FLOOR, alpha);
        const surfaceAlpha = clamp(alpha + 0.08, 0, 1);
        const lighter = rgb.map(v => Math.min(255, v + 14));
        const dockAlpha = clamp(num(cfg.dockOpacity, 0.9), 0, 1);
        const quoteBlur = cfg.quoteBlur !== false;
        const pageBgList = Array.isArray(cfg.pluginPageBg) ? cfg.pluginPageBg : [];
        const pageBgSig = pageBgList.map(item => (item && typeof item === "object"
            ? `${item.selector || ""}\u0002${item.name || ""}\u0002${item.enabled === false ? 0 : 1}`
            : "")).join("\u0001");
        const sig = `${this.themeKey()}|${strength.toFixed(3)}|${dockAlpha.toFixed(3)}|${quoteBlur ? 1 : 0}|${pageBgSig}`;
        if (sig === this.cssSig) {
            return;
        }
        this.cssSig = sig;
        const vars = [
            `--b3-theme-background: ${toRgba(rgb, alpha)} !important;`,
            `--b3-theme-background-light: ${toRgba(lighter, clamp(alpha + 0.04, 0, 1))} !important;`,
            `--b3-theme-surface: ${toRgba(rgb, surfaceAlpha)} !important;`,
            `--b3-theme-surface-light: ${toRgba(lighter, clamp(surfaceAlpha + 0.04, 0, 1))} !important;`,
        ].join(" ");
        const quoteCss = quoteBlur ? `
/* 引述块毛玻璃：单层低半径模糊，控制性能开销 */
html.mp4wp #layouts .layout__center .protyle-wysiwyg .bq {
    background-color: ${toRgba(rgb, GLASS_ALPHA)} !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR_PX}px) !important;
    backdrop-filter: blur(${GLASS_BLUR_PX}px) !important;
}` : "";
        const pageBgSelectors = [];
        pageBgList.forEach((item, index) => {
            if (!item || item.enabled === false || typeof item.selector !== "string" || !item.selector.trim()) {
                return;
            }
            const keyword = extractPageTitleKeyword(item.name);
            if (!keyword) {
                return;
            }
            const gate = `.mp4wp-pg-${index}`;
            for (const part of splitSelectorList(item.selector)) {
                let scoped;
                if (/^html(?![\w-])/i.test(part)) {
                    scoped = `html.mp4wp${gate}${part.slice(4)}`;
                } else if (/^:root(?![\w-])/i.test(part)) {
                    scoped = `html.mp4wp${gate}${part.slice(5)}`;
                } else {
                    scoped = `html.mp4wp${gate} ${part}`;
                }
                if (!pageBgSelectors.includes(scoped)) {
                    pageBgSelectors.push(scoped);
                }
            }
        });
        const pageBgCss = pageBgSelectors.length ? `
/* 自定义其他插件文档页弹窗背景：与引述块一致的毛玻璃模糊；元素不存在或无页标题关键词时不命中，无轮询 */
${pageBgSelectors.map(sel => `${sel}:not(#mp4wp-pb1):not(#mp4wp-pb2) {
    background-color: ${toRgba(rgb, GLASS_ALPHA)} !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR_PX}px) !important;
    backdrop-filter: blur(${GLASS_BLUR_PX}px) !important;
}`).join("\n")}` : "";
        this.styleEl.textContent = `${BASE_CSS}${PANEL_CSS}
html.mp4wp-vars, html.mp4wp-vars body { ${vars} }
html.mp4wp body .b3-menu, html.mp4wp body .b3-menu__items,
html.mp4wp body .b3-dialog__container, html.mp4wp body .b3-dialog__body,
html.mp4wp #commonMenu .b3-dialog__container, html.mp4wp #commonMenu .b3-dialog,
html.mp4wp body .b3-tooltips, html.mp4wp body .protyle-util {
    background-color: ${toRgba(rgb, dialogAlpha)} !important;
}
/* 侧边栏 / 状态栏 / 工具栏 / 浮动窗口：主题色变量局部透明，整棵子树不再逐层叠加 */
html.mp4wp-vars #layouts, html.mp4wp-vars #toolbar, html.mp4wp-vars #status, html.mp4wp-vars .layout--float {
    --b3-theme-background: transparent !important;
    --b3-theme-background-light: transparent !important;
    --b3-theme-surface: transparent !important;
    --b3-theme-surface-light: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
}
/* 编辑区一层半透明，透明度由界面透明强度控制（内部仍强制透明，避免叠加） */
html.mp4wp-vars .layout__center {
    --b3-theme-background: transparent !important;
    --b3-theme-background-light: transparent !important;
    --b3-theme-surface: transparent !important;
    --b3-theme-surface-light: transparent !important;
}
/* 顶栏、状态栏、标签栏保持透明，不随强度变化 */
/* 两侧停靠栏统一刷一层深灰，内部各层已强制透明，因此不会叠加 */
html.mp4wp .layout__dockl, html.mp4wp .layout__dockr, html.mp4wp .layout__dockb,
html.mp4wp #dockLeft, html.mp4wp #dockRight, html.mp4wp #dockBottom {
    background-color: ${toRgba(rgb, dockAlpha)} !important;
    background-image: none !important;
}
html.mp4wp .layout__dockl::before, html.mp4wp .layout__dockl::after,
html.mp4wp .layout__dockr::before, html.mp4wp .layout__dockr::after,
html.mp4wp .layout__dockb::before, html.mp4wp .layout__dockb::after,
html.mp4wp #dockLeft::before, html.mp4wp #dockLeft::after,
html.mp4wp #dockRight::before, html.mp4wp #dockRight::after,
html.mp4wp #dockBottom::before, html.mp4wp #dockBottom::after {
    background-color: transparent !important;
    background-image: none !important;
}
${quoteCss}
${pageBgCss}
/* 数据库表头吸顶固定时仅隐藏与表头相交的列表部分（由脚本处理） */
/* 视图与主键之间的白色分割线 */
html.mp4wp #layouts .layout__center .av__container > .av__header,
html.mp4wp #layouts .layout__center .av__container .av__views--fixed {
    border-bottom: 1px solid rgba(255, 255, 255, 0.5) !important;
}
/* 斜杠菜单与选中文字工具栏：背景透明度仅跟随“界面透明强度（明/暗色）” */
html.mp4wp-vars #layouts .protyle-hint,
html.mp4wp-vars #layouts .layout__center .protyle-toolbar {
    background-color: ${toRgba(rgb, alpha)} !important;
}`;
    }

    apply(cfg, url) {
        if (!this.root || !this.video || !this.mask) {
            return;
        }
        this.cfg = cfg;
        document.documentElement.classList.add("mp4wp");
        document.documentElement.classList.add("mp4wp-vars");
        this.scheduleCss(cfg);
        this.startTabWatch();
        if (cfg.fixedHeaderMask !== false) {
            this.startFixedMask();
        } else {
            this.stopFixedMask();
        }

        this.mask.style.backgroundColor = parseColor(cfg.maskColor) ? cfg.maskColor : "#000000";
        const maskOpacity = clamp(num(cfg.maskOpacity, 0.25), 0, 1);
        this.mask.style.opacity = String(maskOpacity);

        const blur = clamp(num(cfg.blur, 0), 0, 40);
        const brightness = clamp(num(cfg.brightness, 1), 0.4, 1.6);
        const contrast = clamp(num(cfg.contrast, 1), 0.4, 2);
        const saturation = clamp(num(cfg.saturation, 1), 0, 2);
        const filters = [];
        if (blur > 0) {
            filters.push(`blur(${blur}px)`);
        }
        if (brightness !== 1) {
            filters.push(`brightness(${brightness})`);
        }
        if (contrast !== 1) {
            filters.push(`contrast(${contrast})`);
        }
        if (saturation !== 1) {
            filters.push(`saturate(${saturation})`);
        }
        const targetFilter = filters.join(" ");
        const zoom = clamp(num(cfg.zoom, 1), 0.5, 1.5) * (1 + Math.min(0.25, blur / 160));
        const shiftX = (clamp(num(cfg.positionX, 0.5), 0, 1) - 0.5) * 20;
        const shiftY = (clamp(num(cfg.positionY, 0.5), 0, 1) - 0.5) * 20;
        this.video.style.transform = `translate(${shiftX.toFixed(2)}%, ${shiftY.toFixed(2)}%) scale(${zoom.toFixed(3)})${cfg.flipX ? " scaleX(-1)" : ""}`;
        const fit = ["cover", "contain", "none", "fill"].includes(cfg.fit) ? cfg.fit : "cover";
        this.video.style.objectFit = fit;
        this.video.style.objectPosition = "center center";

        const volume = clamp(num(cfg.volume, 0), 0, 1);
        const muted = !!cfg.muted || volume <= 0;
        this.video.muted = muted;
        this.video.volume = muted ? 0 : volume;
        this.video.playbackRate = clamp(num(cfg.rate, 1), 0.25, 2);

        if (url && this.video.dataset.src !== url) {
            this.video.dataset.src = url;
            this.video.src = url;
        }
        this.root.style.display = "";
        if (!this.shown && cfg.fadeIn) {
            this.fadeInTo(targetFilter, maskOpacity);
        } else {
            this.cancelFade();
            this.video.style.filter = targetFilter;
            this.video.style.opacity = "";
            this.shown = true;
        }
        if (cfg.paused) {
            this.video.pause();
        } else {
            this.playWithFallback(cfg);
        }
    }

    scheduleCss(cfg) {
        this.cssCfg = cfg;
        if (this.cssTimer) {
            return;
        }
        this.cssTimer = requestAnimationFrame(() => {
            this.cssTimer = 0;
            const next = this.cssCfg;
            if (next) {
                this.rebuildCss(next);
            }
        });
    }

    playWithFallback(cfg) {
        const video = this.video;
        if (!video) {
            return;
        }
        const targetMuted = !!cfg.muted || num(cfg.volume, 0) <= 0;
        const targetVolume = targetMuted ? 0 : clamp(num(cfg.volume, 0), 0, 1);
        if (!this.unmute) {
            video.muted = true;
            video.volume = 0;
        }
        const playing = video.play();
        if (playing && typeof playing.then === "function") {
            playing.then(() => {
                if (!this.unmute) {
                    video.muted = true;
                    video.volume = 0;
                    return;
                }
                video.muted = targetMuted;
                video.volume = targetVolume;
            }).catch(() => {
                if (!this.unmute) {
                    return;
                }
                video.muted = true;
                video.volume = 0;
                const retry = video.play();
                if (retry && typeof retry.catch === "function") {
                    retry.catch(() => {});
                }
            });
        }
    }

    hide() {
        if (!this.root) {
            this.removeClasses();
            return;
        }
        const fade = !!(this.cfg && this.cfg.fadeIn);
        if (fade && this.shown) {
            this.fadeOut();
            return;
        }
        this.cancelFade();
        this.removeClasses();
        this.root.style.display = "none";
        this.shown = false;
        if (this.video) {
            try {
                this.video.pause();
            } catch (e) {
                // 忽略暂停异常
            }
        }
    }

    removeClasses() {
        document.documentElement.classList.remove("mp4wp");
        document.documentElement.classList.remove("mp4wp-vars");
        this.stopFixedMask();
        this.stopTabWatch();
    }

    cancelFade() {
        if (this.fadeTimer) {
            clearTimeout(this.fadeTimer);
            this.fadeTimer = null;
        }
        if (this.fadeRaf) {
            cancelAnimationFrame(this.fadeRaf);
            this.fadeRaf = 0;
        }
        if (this.video) {
            this.video.style.transition = "";
        }
        if (this.mask) {
            this.mask.style.transition = "";
        }
    }

    fadeInTo(targetFilter, maskOpacity) {
        this.cancelFade();
        this.shown = true;
        const video = this.video;
        const mask = this.mask;
        if (!video || !mask) {
            return;
        }
        video.style.filter = targetFilter;
        video.style.opacity = "";
        mask.style.transition = `opacity ${FADE_IN_MS}ms ease`;
        mask.style.opacity = "1";
        void mask.offsetWidth;
        this.fadeRaf = requestAnimationFrame(() => {
            this.fadeRaf = 0;
            if (!this.shown || !this.mask) {
                return;
            }
            this.mask.style.opacity = String(maskOpacity);
        });
        this.fadeTimer = setTimeout(() => {
            this.fadeTimer = null;
            if (this.mask) {
                this.mask.style.transition = "";
                this.mask.style.opacity = String(maskOpacity);
            }
        }, FADE_IN_MS + 200);
    }

    fadeOut() {
        this.cancelFade();
        const video = this.video;
        const mask = this.mask;
        this.shown = false;
        if (!video || !this.root || !mask) {
            this.removeClasses();
            if (this.root) {
                this.root.style.display = "none";
            }
            return;
        }
        mask.style.transition = `opacity ${FADE_OUT_MS}ms ease`;
        mask.style.opacity = "1";
        this.fadeTimer = setTimeout(() => {
            this.fadeTimer = null;
            this.removeClasses();
            if (this.root) {
                this.root.style.display = "none";
            }
            mask.style.transition = "";
            mask.style.opacity = "";
            video.style.transform = "";
            video.style.filter = "";
            try {
                video.pause();
            } catch (e) {
                // 忽略
            }
        }, FADE_OUT_MS + 50);
    }

    unmount() {
        this.cancelFade();
        this.stopFixedMask();
        this.stopTabWatch();
        if (this.cssTimer) {
            cancelAnimationFrame(this.cssTimer);
            this.cssTimer = 0;
        }
        this.cssSig = "";
        this.cssCfg = null;
        if (this.themeTimer) {
            clearTimeout(this.themeTimer);
            this.themeTimer = null;
        }
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        if (this.video) {
            try {
                this.video.pause();
                this.video.removeAttribute("src");
                this.video.load();
            } catch (e) {
                // 忽略卸载异常
            }
        }
        if (this.root) {
            this.root.remove();
        }
        if (this.styleEl) {
            this.styleEl.remove();
        }
        document.documentElement.classList.remove("mp4wp");
        document.documentElement.classList.remove("mp4wp-vars");
        this.root = null;
        this.video = null;
        this.mask = null;
        this.styleEl = null;
        this.cfg = null;
    }
}

module.exports = class Mp4WallpaperPlugin extends Plugin {
    onload() {
        this.disposed = false;
        this.topBar = null;
        this.mini = null;
        this.setting = null;
        this.layer = new WallpaperLayer();
        this.server = new MediaServer();
        this.config = this.normalizeConfig(null);
        this.saveTimer = null;
        this.scanResult = null;
        this.libraryDialog = null;
        this.libraryRoot = null;
        this.libraryGrid = null;
        this.libraryObserver = null;
        this.libraryQueue = [];
        this.libraryActive = 0;
        this.libraryCleanup = [];
        this.libraryRefresh = null;
        this.libraryItemMap = new Map();
        this.thumbCache = new Map();
        this.listsBarEl = null;
        this.createListDialog = null;
        this.pageBgDialog = null;
        this.pageBgItemDialog = null;
        this.lists = [];
        this.listUndo = [];
        this.listFilterId = null;
        this.autoPlayTimers = [];
        this.autoPlayWarned = false;
        this.existsCache = new Map();
        this.settingsSearchTimer = null;
        this.librarySearchTimer = null;
        this.audioUnlocked = false;
        this.thumbBytes = 0;
        this.thumbDirPath = "";
        this.cacheLabel = null;
        this.blurPaused = false;
        this.hiddenPaused = false;
        this.batteryPaused = false;
        this.battery = null;
        this.batteryBound = false;
        this.perf = {overlay: null, nodes: null, timer: null, raf: 0, frames: 0, last: 0, videoFrames: 0, videoLast: 0, videoFps: 0, uiFps: 0, frameMs: 0, rvfc: 0};
        this.onWindowBlur = () => {
            if (!this.config.pauseOnBlur) {
                return;
            }
            this.blurPaused = true;
            this.syncPlayback();
        };
        this.onWindowFocus = () => {
            if (!this.blurPaused) {
                return;
            }
            this.blurPaused = false;
            this.syncPlayback();
        };
        this.onBatteryChange = () => this.applyBattery();
        this.onAudioUnlock = () => {
            if (this.audioUnlocked) {
                return;
            }
            this.audioUnlocked = true;
            window.removeEventListener("pointerdown", this.onAudioUnlock, true);
            window.removeEventListener("keydown", this.onAudioUnlock, true);
            this.layer.unmute = true;
            const video = this.layer.video;
            if (!video) {
                return;
            }
            const muted = !!this.config.muted || num(this.config.volume, 0) <= 0;
            video.muted = muted;
            video.volume = muted ? 0 : clamp(num(this.config.volume, 0), 0, 1);
            if (video.paused && this.config.enabled && !this.config.paused) {
                const playing = video.play();
                if (playing && typeof playing.catch === "function") {
                    playing.catch(() => {});
                }
            }
        };
        this.onBeforeUnload = () => {
            const layer = this.layer;
            const video = layer && layer.video;
            if (!video) {
                return;
            }
            try {
                video.style.transition = "filter .25s ease, opacity .25s ease";
                video.style.filter = `${video.style.filter || ""} blur(26px)`;
                video.style.opacity = "0";
            } catch (e) {
                // 忽略
            }
        };
        this.onVisibility = () => {
            this.hiddenPaused = !!this.config.pauseHidden && document.visibilityState === "hidden";
            this.syncPlayback();
        };
    }

    async onLayoutReady() {
        if (this.disposed) {
            return;
        }
        try {
            await this.restore();
        } catch (e) {
            console.warn("[mp4wp] restore failed", e);
        }
        this.addTopBarButton();
    }

    t(key, ...args) {
        let text = this.i18n && typeof this.i18n[key] === "string" && this.i18n[key]
            ? this.i18n[key]
            : FALLBACK_I18N[key];
        if (typeof text !== "string" || !text) {
            text = key;
        }
        for (let i = 0; i < args.length; i++) {
            text = text.split(`{${i}}`).join(String(args[i]));
        }
        return text;
    }

    normalizeConfig(raw) {
        const cfg = Object.assign({}, DEFAULTS, {dirs: [], playlist: [], metaMap: {}, ratingFilter: ["everyone"], lists: []});
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
            return cfg;
        }
        cfg.enabled = typeof raw.enabled === "boolean" ? raw.enabled : cfg.enabled;
        cfg.showTopBar = typeof raw.showTopBar === "boolean" ? raw.showTopBar : cfg.showTopBar;
        cfg.thumbCache = typeof raw.thumbCache === "boolean" ? raw.thumbCache : cfg.thumbCache;
        cfg.cacheLimitMB = clamp(num(raw.cacheLimitMB, cfg.cacheLimitMB), 1, 4096);
        cfg.paused = typeof raw.paused === "boolean" ? raw.paused : cfg.paused;
        cfg.weDir = typeof raw.weDir === "string" ? raw.weDir.trim() : "";
        cfg.customDir = typeof raw.customDir === "string" ? raw.customDir.trim() : "";
        cfg.dirs = Array.isArray(raw.dirs)
            ? raw.dirs.filter(item => typeof item === "string" && item.trim()).map(item => item.trim())
            : [];
        if (!cfg.weDir && !cfg.customDir && cfg.dirs.length) {
            cfg.customDir = cfg.dirs.join("\n");
        }
        cfg.playlist = Array.isArray(raw.playlist)
            ? raw.playlist.filter(item => typeof item === "string" && item).slice(0, MAX_PLAYLIST)
            : [];
        cfg.ratingFilter = Array.isArray(raw.ratingFilter)
            ? raw.ratingFilter.filter(item => RATING_TIERS.includes(item))
            : [];
        if (!cfg.ratingFilter.length) {
            cfg.ratingFilter = ["everyone"];
        }
        cfg.metaMap = raw.metaMap && typeof raw.metaMap === "object" && !Array.isArray(raw.metaMap) ? raw.metaMap : {};
        cfg.lists = Array.isArray(raw.lists)
            ? raw.lists.filter(item => item && typeof item.name === "string" && item.name.trim()).map(item => ({
                id: typeof item.id === "string" && item.id ? item.id : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                name: item.name.trim().slice(0, 40),
                items: Array.isArray(item.items) ? item.items.filter(p => typeof p === "string" && p) : [],
            }))
            : [];
        cfg.file = typeof raw.file === "string" ? raw.file : "";
        cfg.fit = ["cover", "contain", "none", "fill"].includes(raw.fit) ? raw.fit : cfg.fit;
        cfg.flipX = typeof raw.flipX === "boolean" ? raw.flipX : cfg.flipX;
        cfg.positionX = clamp(num(raw.positionX, cfg.positionX), 0, 1);
        cfg.positionY = clamp(num(raw.positionY, cfg.positionY), 0, 1);
        cfg.zoom = clamp(num(raw.zoom, cfg.zoom), 0.5, 1.5);
        cfg.blur = clamp(num(raw.blur, cfg.blur), 0, 40);
        cfg.brightness = clamp(num(raw.brightness, cfg.brightness), 0.4, 1.6);
        cfg.contrast = clamp(num(raw.contrast, cfg.contrast), 0.4, 2);
        cfg.saturation = clamp(num(raw.saturation, cfg.saturation), 0, 2);
        cfg.quoteBlur = typeof raw.quoteBlur === "boolean" ? raw.quoteBlur : cfg.quoteBlur;
        cfg.fixedHeaderMask = typeof raw.fixedHeaderMask === "boolean" ? raw.fixedHeaderMask : cfg.fixedHeaderMask;
        cfg.pluginPageBg = Array.isArray(raw.pluginPageBg)
            ? raw.pluginPageBg.filter(item => item && typeof item === "object" && typeof item.selector === "string" && cleanCustomSelector(item.selector)).slice(0, MAX_PLUGIN_PAGE_BG).map(item => ({
                id: typeof item.id === "string" && item.id ? item.id : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                name: (typeof item.name === "string" && item.name.trim() ? item.name.trim() : "自定义").slice(0, 40),
                selector: cleanCustomSelector(item.selector),
                enabled: item.enabled !== false,
            }))
            : [];
        cfg.maskColor = parseColor(raw.maskColor) ? String(raw.maskColor) : cfg.maskColor;
        cfg.maskOpacity = clamp(num(raw.maskOpacity, cfg.maskOpacity), 0, 1);
        const legacyStrength = clamp(num(raw.uiStrength, cfg.uiStrength), 0, 1);
        cfg.uiStrength = legacyStrength;
        cfg.uiStrengthLight = clamp(num(raw.uiStrengthLight, legacyStrength), 0, 1);
        cfg.uiStrengthDark = clamp(num(raw.uiStrengthDark, legacyStrength), 0, 1);
        cfg.dockOpacity = clamp(num(raw.dockOpacity, cfg.dockOpacity), 0, 1);
        cfg.muted = typeof raw.muted === "boolean" ? raw.muted : cfg.muted;
        cfg.volume = clamp(num(raw.volume, cfg.volume), 0, 1);
        cfg.rate = clamp(num(raw.rate, cfg.rate), 0.25, 2);
        cfg.pauseOnBlur = typeof raw.pauseOnBlur === "boolean" ? raw.pauseOnBlur : cfg.pauseOnBlur;
        cfg.pauseHidden = typeof raw.pauseHidden === "boolean" ? raw.pauseHidden : cfg.pauseHidden;
        cfg.pauseOnBattery = typeof raw.pauseOnBattery === "boolean" ? raw.pauseOnBattery : cfg.pauseOnBattery;
        cfg.startPaused = typeof raw.startPaused === "boolean" ? raw.startPaused : cfg.startPaused;
        cfg.perfMonitor = typeof raw.perfMonitor === "boolean" ? raw.perfMonitor : cfg.perfMonitor;
        cfg.fadeIn = typeof raw.fadeIn === "boolean" ? raw.fadeIn : cfg.fadeIn;
        cfg.sortByName = typeof raw.sortByName === "boolean" ? raw.sortByName : cfg.sortByName;
        return cfg;
    }

    async restore() {
        if (!nodeRequire("fs")) {
            showMessage(this.t("onlyDesktop"));
            return;
        }
        let saved = null;
        try {
            saved = await this.loadData(CONFIG_FILE);
        } catch (e) {
            saved = null;
        }
        this.config = this.normalizeConfig(saved);
        this.loadLocalLists();
        this.loadLocalLibrary();
        this.config.paused = !!this.config.startPaused;
        this.blurPaused = false;
        this.hiddenPaused = false;
        this.batteryPaused = false;
        this.layer.onError = () => showMessage(this.t("playFailed"));
        this.layer.mount();
        document.addEventListener("visibilitychange", this.onVisibility);
        window.addEventListener("blur", this.onWindowBlur);
        window.addEventListener("focus", this.onWindowFocus);
        window.addEventListener("pointerdown", this.onAudioUnlock, true);
        window.addEventListener("keydown", this.onAudioUnlock, true);
        window.addEventListener("beforeunload", this.onBeforeUnload);
        this.initBattery();

        const cfg = this.config;
        if (cfg.enabled && !cfg.file) {
            const list = this.validPlaylist();
            if (list.length) {
                cfg.file = list[0];
            }
        }
        if (!cfg.enabled) {
            return;
        }
        if (cfg.file && !this.fileExists(cfg.file)) {
            cfg.enabled = false;
            this.scheduleSave();
            showMessage(this.t("fileMissing"));
            return;
        }
        if (cfg.file && !this.ratingAllowed(cfg.file)) {
            const list = this.validPlaylist();
            if (!list.length) {
                cfg.enabled = false;
                this.scheduleSave();
                showMessage(this.t("emptyByRating"));
                return;
            }
            cfg.file = list[0];
        }
        if (cfg.file) {
            await this.liveApply();
            this.autoPlayTimers = [
                setTimeout(() => this.ensurePlaying(), 800),
                setTimeout(() => this.ensurePlaying(), 2000),
            ];
        }
    }

    ensurePlaying() {
        if (this.disposed || !this.config.enabled || this.config.paused) {
            return;
        }
        const video = this.layer.video;
        if (!video) {
            return;
        }
        if (!video.paused) {
            return;
        }
        video.muted = true;
        video.volume = 0;
        const playing = video.play();
        if (playing && typeof playing.then === "function") {
            playing.then(() => {
                if (!this.audioUnlocked) {
                    video.muted = true;
                    video.volume = 0;
                    return;
                }
                const muted = !!this.config.muted || num(this.config.volume, 0) <= 0;
                video.muted = muted;
                video.volume = muted ? 0 : clamp(num(this.config.volume, 0), 0, 1);
            }).catch(() => {
                if (!this.autoPlayWarned) {
                    this.autoPlayWarned = true;
                    showMessage(this.t("autoPlayBlocked"));
                }
            });
        }
    }

    fileExists(file) {
        const fs = nodeRequire("fs");
        if (!fs || !file) {
            return false;
        }
        const cached = this.existsCache.get(file);
        const now = Date.now();
        if (cached && now - cached.t < EXIST_CACHE_MS) {
            return cached.ok;
        }
        let ok = false;
        try {
            ok = fs.statSync(file).isFile();
        } catch (e) {
            ok = false;
        }
        this.existsCache.set(file, {ok, t: now});
        return ok;
    }

    metaOf(file) {
        const map = this.config.metaMap;
        return map && typeof map === "object" ? map[file] : null;
    }

    ratingOfFile(file) {
        const meta = this.metaOf(file);
        return meta && typeof meta.rating === "string" ? meta.rating : "unrated";
    }

    titleOfFile(file) {
        const meta = this.metaOf(file);
        return meta && typeof meta.title === "string" && meta.title ? meta.title : basename(file);
    }

    ratingAllowed(file) {
        const allowed = Array.isArray(this.config.ratingFilter) && this.config.ratingFilter.length
            ? this.config.ratingFilter
            : ["everyone"];
        return allowed.includes(this.ratingOfFile(file));
    }

    validPlaylist() {
        const list = Array.isArray(this.config.playlist) ? this.config.playlist : [];
        const filtered = list.filter(item => typeof item === "string" && item && this.fileExists(item) && this.ratingAllowed(item));
        if (!this.listFilterId) {
            return filtered;
        }
        const target = this.lists.find(item => item.id === this.listFilterId);
        if (!target) {
            this.listFilterId = null;
            return filtered;
        }
        const allowed = new Set(target.items);
        return filtered.filter(item => allowed.has(item));
    }

    async liveApply() {
        if (this.disposed) {
            return;
        }
        const cfg = this.config;
        this.layer.unmute = this.audioUnlocked;
        if (!cfg.enabled || !cfg.file) {
            this.layer.hide();
            this.scheduleSave();
            this.syncMini();
            return;
        }
        const ok = await this.server.start();
        if (this.disposed) {
            return;
        }
        if (!ok) {
            showMessage(this.t("serveFailed"));
            this.layer.hide();
            this.syncMini();
            return;
        }
        const url = this.server.urlFor(cfg.file);
        if (!url) {
            this.layer.hide();
            return;
        }
        this.layer.apply(cfg, url);
        this.scheduleSave();
        this.syncMini();
        this.syncPlayback();
    }

    syncPlayback() {
        const video = this.layer.video;
        if (!video || !this.config.enabled || !this.config.file) {
            return;
        }
        const paused = !!this.config.paused || this.blurPaused || this.hiddenPaused || this.batteryPaused;
        if (paused) {
            try {
                video.pause();
            } catch (e) {
                // 忽略暂停异常
            }
            return;
        }
        if (!this.audioUnlocked) {
            video.muted = true;
            video.volume = 0;
        }
        const playing = video.play();
        if (playing && typeof playing.then === "function") {
            playing.then(() => {
                if (!this.audioUnlocked) {
                    video.muted = true;
                    video.volume = 0;
                    return;
                }
                const targetMuted = !!this.config.muted || num(this.config.volume, 0) <= 0;
                video.muted = targetMuted;
                video.volume = targetMuted ? 0 : clamp(num(this.config.volume, 0), 0, 1);
            }).catch(() => {
                if (!this.audioUnlocked) {
                    return;
                }
                video.muted = true;
                video.volume = 0;
                const retry = video.play();
                if (retry && typeof retry.catch === "function") {
                    retry.catch(() => {});
                }
            });
        }
    }

    initBattery() {
        if (!this.config.pauseOnBattery || typeof navigator.getBattery !== "function") {
            this.releaseBattery();
            this.batteryPaused = false;
            return;
        }
        if (this.battery && this.batteryBound) {
            this.applyBattery();
            return;
        }
        navigator.getBattery().then(battery => {
            if (this.disposed) {
                return;
            }
            this.battery = battery;
            if (!this.batteryBound) {
                battery.addEventListener("levelchange", this.onBatteryChange);
                battery.addEventListener("chargingchange", this.onBatteryChange);
                this.batteryBound = true;
            }
            this.applyBattery();
        }).catch(() => {});
    }

    releaseBattery() {
        if (this.battery && this.batteryBound) {
            try {
                this.battery.removeEventListener("levelchange", this.onBatteryChange);
                this.battery.removeEventListener("chargingchange", this.onBatteryChange);
            } catch (e) {
                // 忽略
            }
        }
        this.batteryBound = false;
        this.battery = null;
    }

    applyBattery() {
        this.batteryPaused = !!this.config.pauseOnBattery && !!this.battery && this.battery.charging === false;
        this.syncPlayback();
    }

    startPerf() {
        if (!this.config.perfMonitor) {
            this.stopPerf();
            return;
        }
        if (!this.perf.overlay) {
            this.perf.overlay = el("div", {class: "mp4wp-perf", text: "--"});
            document.body.append(this.perf.overlay);
        }
        if (this.perf.timer) {
            return;
        }
        this.perf.frames = 0;
        this.perf.last = performance.now();
        this.perf.videoFrames = 0;
        this.perf.videoLast = performance.now();
        const tick = () => {
            if (!this.perf.timer || this.disposed) {
                return;
            }
            this.perf.frames += 1;
            this.perf.raf = requestAnimationFrame(tick);
        };
        this.perf.timer = setInterval(() => this.updatePerf(), 1000);
        this.perf.raf = requestAnimationFrame(tick);
        this.watchVideoFrames();
    }

    watchVideoFrames() {
        const video = this.layer.video;
        if (!video || typeof video.requestVideoFrameCallback !== "function") {
            return;
        }
        const step = () => {
            if (this.disposed || !this.config.perfMonitor || !this.perf.timer) {
                return;
            }
            this.perf.videoFrames += 1;
            this.perf.rvfc = video.requestVideoFrameCallback(step);
        };
        this.perf.rvfc = video.requestVideoFrameCallback(step);
    }

    updatePerf() {
        const now = performance.now();
        const elapsed = Math.max(1, now - this.perf.last);
        const frames = this.perf.frames;
        this.perf.uiFps = Math.round(frames * 1000 / elapsed);
        this.perf.frameMs = frames ? Math.round((elapsed / frames) * 100) / 100 : 0;
        this.perf.frames = 0;
        this.perf.last = now;
        const videoElapsed = Math.max(1, now - this.perf.videoLast);
        this.perf.videoFps = Math.round(this.perf.videoFrames * 1000 / videoElapsed);
        this.perf.videoFrames = 0;
        this.perf.videoLast = now;
        if (this.perf.overlay) {
            this.perf.overlay.textContent = this.t("perfOverlay", this.perf.videoFps, this.perf.frameMs.toFixed(2), this.perf.uiFps);
        }
        if (this.perf.nodes) {
            this.perf.nodes.videoFps.textContent = `${this.perf.videoFps} fps`;
            this.perf.nodes.frameMs.textContent = `${this.perf.frameMs.toFixed(2)} ms`;
            this.perf.nodes.uiFps.textContent = `${this.perf.uiFps} fps`;
        }
    }

    stopPerf() {
        if (this.perf.timer) {
            clearInterval(this.perf.timer);
            this.perf.timer = null;
        }
        if (this.perf.raf) {
            cancelAnimationFrame(this.perf.raf);
            this.perf.raf = 0;
        }
        if (this.perf.overlay) {
            this.perf.overlay.remove();
            this.perf.overlay = null;
        }
        this.perf.nodes = null;
        this.perf.videoFps = 0;
        this.perf.uiFps = 0;
        this.perf.frameMs = 0;
    }

    resetDefaults() {
        const cfg = this.config;
        const kept = {
            weDir: cfg.weDir,
            customDir: cfg.customDir,
            playlist: cfg.playlist,
            metaMap: cfg.metaMap,
            file: cfg.file,
            ratingFilter: cfg.ratingFilter,
            enabled: cfg.enabled,
        };
        Object.assign(cfg, this.normalizeConfig(null), kept, {paused: false});
        this.applyBattery();
        this.liveApply();
        this.syncMini();
        this.scheduleSave();
        showMessage(this.t("resetDone"));
    }

    scheduleSave() {
        if (this.saveTimer) {
            clearTimeout(this.saveTimer);
        }
        this.saveTimer = setTimeout(() => {
            this.saveTimer = null;
            this.flushSave();
        }, 300);
    }

    async flushSave() {
        if (this.disposed) {
            return;
        }
        try {
            const payload = Object.assign({}, this.config, {playlist: [], metaMap: {}, lists: []});
            const ret = await this.saveData(CONFIG_FILE, payload);
            if (ret && typeof ret === "object" && typeof ret.code === "number" && ret.code !== 0) {
                console.warn("[mp4wp] saveData failed", ret);
            }
        } catch (e) {
            console.warn("[mp4wp] save failed", e);
        }
    }

    addTopBarButton() {
        if (this.disposed || this.topBar || !this.config.showTopBar) {
            return;
        }
        const element = this.addTopBar({
            icon: "iconImage",
            title: this.t("topBarTitle"),
            position: "right",
            contextMenu: menu => {
                menu.addItem({icon: "iconSettings", label: this.t("openSetting"), click: () => this.openSetting()});
                menu.addItem({icon: "iconRefresh", label: this.t("rescan"), click: () => this.scanNow(true)});
            },
        });
        this.topBar = element;
        this.buildMini(element);
    }

    removeTopBar() {
        if (this.topBar) {
            try {
                this.topBar.remove();
            } catch (e) {
                // 忽略
            }
            this.topBar = null;
        }
        this.mini = null;
    }

    buildMini(element) {
        element.classList.add("mp4wp-mini");
        element.style.width = "auto";
        element.style.padding = "0 4px";
        element.replaceChildren();

        const make = (icon, title, onClick) => {
            const node = el("div", {class: "mp4wp-mini-btn", title});
            node.dataset.icon = icon;
            node.append(createMiniIcon(icon));
            node.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();
                onClick();
            });
            return node;
        };

        this.mini = {
            prev: make("prev", this.t("prev"), () => this.navWallpaper(-1)),
            pause: make("pause", this.t("pause"), () => this.togglePause()),
            next: make("next", this.t("next"), () => this.navWallpaper(1)),
            power: make("close", this.t("toggleOn"), () => this.toggleEnabled()),
            library: make("library", this.t("libraryButton"), () => this.openLibrary()),
        };
        element.append(this.mini.prev, this.mini.pause, this.mini.next, this.mini.power, this.mini.library);
        element.addEventListener("click", () => this.openSetting());
        this.syncMini();
    }

    syncMini() {
        if (!this.mini) {
            return;
        }
        const cfg = this.config;
        this.setMiniIcon(this.mini.pause, cfg.paused ? "play" : "pause");
        this.mini.pause.title = cfg.paused ? this.t("resume") : this.t("pause");
        this.setMiniIcon(this.mini.power, cfg.enabled ? "close" : "power");
        this.mini.power.title = cfg.enabled ? this.t("toggleOn") : this.t("toggleOff");
        this.mini.pause.classList.toggle("mp4wp-mini-btn--off", !cfg.enabled);
        this.mini.next.classList.toggle("mp4wp-mini-btn--off", !cfg.enabled);
        this.mini.prev.classList.toggle("mp4wp-mini-btn--off", !cfg.enabled);
    }

    setMiniIcon(node, name) {
        if (!node || node.dataset.icon === name) {
            return;
        }
        node.dataset.icon = name;
        node.replaceChildren(createMiniIcon(name));
    }

    togglePause() {
        const cfg = this.config;
        if (!cfg.file) {
            showMessage(this.t("scanEmpty"));
            return;
        }
        cfg.paused = !cfg.paused;
        this.liveApply();
    }

    toggleEnabled() {
        const cfg = this.config;
        if (cfg.enabled) {
            cfg.enabled = false;
            this.liveApply();
            return;
        }
        if (!cfg.file) {
            const list = this.validPlaylist();
            if (!list.length) {
                showMessage(this.t("scanEmpty"));
                return;
            }
            cfg.file = list[0];
        }
        cfg.enabled = true;
        cfg.paused = false;
        this.liveApply();
    }

    async navWallpaper(step) {
        const cfg = this.config;
        let list = this.validPlaylist();
        if (!list.length) {
            const result = await this.scanNow(false);
            if (!result || !result.files.length) {
                showMessage(this.t("scanEmpty"));
                return;
            }
            list = this.validPlaylist();
        }
        if (!list.length) {
            showMessage(this.t("scanNone"));
            return;
        }
        let index = list.indexOf(cfg.file);
        if (index < 0) {
            index = step > 0 ? -1 : 0;
        }
        cfg.file = list[(index + step + list.length) % list.length];
        cfg.enabled = true;
        cfg.paused = false;
        this.liveApply();
    }

    async scanNow(notify) {
        const cfg = this.config;
        const weDirs = String(cfg.weDir || "").split(/\r?\n/).map(item => item.trim()).filter(Boolean);
        const customDirs = String(cfg.customDir || "").split(/\r?\n/).map(item => item.trim()).filter(Boolean);
        if (!weDirs.length && !customDirs.length) {
            if (notify) {
                showMessage(this.t("scanEmpty"));
            }
            return null;
        }
        if (!nodeRequire("fs")) {
            showMessage(this.t("onlyDesktop"));
            return null;
        }
        let result;
        try {
            result = await scanVideos(weDirs, customDirs);
        } catch (e) {
            console.warn("[mp4wp] scan failed", e);
            result = {files: [], badDirs: [], truncated: false};
        }
        if (result.error) {
            showMessage(this.t("onlyDesktop"));
            return null;
        }
        this.scanResult = result;
        const metaMap = {};
        for (const item of result.files) {
            metaMap[item.path] = {
                title: item.title || item.name,
                rating: item.rating || "unrated",
                preview: item.preview || "",
                mtime: item.mtime || 0,
            };
        }
        cfg.metaMap = metaMap;
        this.existsCache.clear();
        for (const item of result.files) {
            this.existsCache.set(item.path, {ok: true, t: Date.now()});
        }
        cfg.playlist = result.files.map(item => item.path).slice(0, MAX_PLAYLIST);
        this.writeLibraryFile();
        this.scheduleSave();
        if (notify) {
            showMessage(this.t("scanResult", result.files.length));
        }
        return result;
    }

    toggleRating(tier, checked) {
        const cfg = this.config;
        const set = new Set(Array.isArray(cfg.ratingFilter) ? cfg.ratingFilter : []);
        if (checked) {
            set.add(tier);
        } else {
            set.delete(tier);
        }
        if (!set.size) {
            set.add("everyone");
            showMessage(this.t("ratingLast"));
        }
        cfg.ratingFilter = RATING_TIERS.filter(item => set.has(item));
        this.scheduleSave();
        if (cfg.file && !this.ratingAllowed(cfg.file)) {
            const list = this.validPlaylist();
            if (list.length) {
                cfg.file = list[0];
                cfg.enabled = true;
                cfg.paused = false;
                this.liveApply();
            } else {
                cfg.enabled = false;
                this.liveApply();
                showMessage(this.t("emptyByRating"));
            }
        }
        if (typeof this.listRender === "function") {
            this.listRender();
        }
        if (typeof this.libraryRefresh === "function") {
            this.libraryRefresh();
        }
    }

    openLibrary() {
        if (this.disposed || this.libraryDialog) {
            return;
        }
        const dialog = new Dialog({
            title: this.t("libraryTitle"),
            content: '<div class="b3-dialog__content mp4wp-lib-dialog"></div>',
            width: "min(1000px, 94vw)",
            height: "min(720px, 88vh)",
            destroyCallback: () => this.closeLibrary(),
        });
        this.libraryDialog = dialog;
        this.libraryRoot = dialog.element.querySelector(".mp4wp-lib-dialog");
        this.libraryQueue = [];
        this.libraryActive = 0;
        this.libraryCleanup = [];
        this.thumbBytes = this.scanCacheSize();
        this.renderLibrary();
    }

    closeLibrary() {
        const dialog = this.libraryDialog;
        this.libraryDialog = null;
        this.releaseLibrary();
        if (!this.config.thumbCache) {
            this.thumbCache.clear();
        }
        if (dialog) {
            try {
                dialog.destroy();
            } catch (e) {
                // 忽略
            }
        }
    }

    releaseLibrary() {
        this.libraryRefresh = null;
        this.cacheLabel = null;
        if (this.librarySearchTimer) {
            clearTimeout(this.librarySearchTimer);
            this.librarySearchTimer = null;
        }
        this.stopThumbWork();
        this.libraryGrid = null;
        if (this.libraryRoot) {
            this.libraryRoot.replaceChildren();
            this.libraryRoot = null;
        }
        this.libraryItemMap = new Map();
    }

    stopThumbWork() {
        this.libraryQueue = [];
        this.libraryActive = 0;
        if (this.libraryObserver) {
            try {
                this.libraryObserver.disconnect();
            } catch (e) {
                // 忽略
            }
            this.libraryObserver = null;
        }
        for (const fn of this.libraryCleanup) {
            try {
                fn();
            } catch (e) {
                // 忽略
            }
        }
        this.libraryCleanup = [];
    }

    renderLibrary() {
        const root = this.libraryRoot;
        if (!root) {
            return;
        }
        root.replaceChildren();
        const cfg = this.config;
        const t = (key, ...args) => this.t(key, ...args);
        const search = el("input", {class: "b3-text-field", type: "search", placeholder: t("searchPlaceholder")});
        search.value = this.searchText || "";
        search.addEventListener("input", () => {
            this.searchText = search.value;
            if (this.librarySearchTimer) {
                clearTimeout(this.librarySearchTimer);
            }
            this.librarySearchTimer = setTimeout(() => {
                this.librarySearchTimer = null;
                this.refreshLibraryGrid();
                if (typeof this.listRender === "function") {
                    this.listRender();
                }
            }, SEARCH_DEBOUNCE_MS);
        });
        const sortLabel = el("label", {class: "mp4wp-rating__item mp4wp-sort"});
        const sortBox = el("input", {type: "checkbox"});
        sortBox.checked = !!cfg.sortByName;
        sortBox.addEventListener("change", () => {
            cfg.sortByName = sortBox.checked;
            this.refreshLibraryGrid();
            if (typeof this.listRender === "function") {
                this.listRender();
            }
            this.scheduleSave();
        });
        sortLabel.append(sortBox, el("span", {text: t("sortByName")}));
        const chips = el("div", {class: "mp4wp-rating"});
        for (const tier of RATING_TIERS) {
            const box = el("input", {type: "checkbox"});
            box.checked = cfg.ratingFilter.includes(tier);
            box.addEventListener("change", () => {
                this.toggleRating(tier, box.checked);
                box.checked = cfg.ratingFilter.includes(tier);
            });
            chips.append(el("label", {class: "mp4wp-rating__item"}, box, el("span", {text: t(RATING_LABELS[tier])})));
        }
        const grid = el("div", {class: "mp4wp-lib-grid"});
        const cacheLabel = el("label", {class: "mp4wp-rating__item mp4wp-cache-switch"});
        const cacheBox = el("input", {type: "checkbox"});
        cacheBox.checked = cfg.thumbCache !== false;
        cacheBox.addEventListener("change", () => {
            cfg.thumbCache = cacheBox.checked;
            if (!cfg.thumbCache) {
                this.clearThumbCache();
                this.refreshLibraryGrid();
            }
            this.scheduleSave();
        });
        cacheLabel.append(cacheBox, el("span", {text: t("cacheTitle")}));
        this.cacheLabel = el("span", {class: "mp4wp-status", text: `${t("cacheSize")} ${formatSize(this.thumbBytes || 0)}`});
        const limitInput = el("input", {class: "b3-text-field mp4wp-limit", type: "number", min: "1", max: "4096", step: "1"});
        limitInput.value = String(Math.round(num(cfg.cacheLimitMB, 20)));
        limitInput.title = t("cacheLimit");
        limitInput.addEventListener("change", () => {
            cfg.cacheLimitMB = clamp(num(limitInput.value, 20), 1, 4096);
            limitInput.value = String(Math.round(cfg.cacheLimitMB));
            this.pruneThumbCache();
            this.scheduleSave();
        });
        const limitWrap = el("label", {class: "mp4wp-limit-wrap"},
            el("span", {text: t("cacheLimit")}),
            limitInput,
            el("span", {text: "MB"}));
        const clearBtn = el("button", {class: "b3-button b3-button--outline", type: "button", text: t("cacheClear")});
        clearBtn.addEventListener("click", () => {
            this.clearThumbCache();
            showMessage(this.t("cacheCleared"));
            this.refreshLibraryGrid();
        });
        const listsBar = el("div", {class: "mp4wp-lib-row mp4wp-lists-row"});
        this.listsBarEl = listsBar;
        const volumeSlider = slider({
            min: 0, max: 1, step: 0.05, value: cfg.volume,
            defaultValue: 0,
            format: value => `${Math.round(value * 100)}%`,
            onInput: value => {
                cfg.volume = value;
                cfg.muted = value <= 0;
                this.liveApply();
            },
        });
        const maskColorInput = el("input", {class: "b3-text-field", type: "color"});
        maskColorInput.style.width = "36px";
        maskColorInput.style.padding = "2px";
        maskColorInput.value = /^#[0-9a-f]{6}$/i.test(cfg.maskColor) ? cfg.maskColor : "#000000";
        maskColorInput.addEventListener("input", () => {
            cfg.maskColor = maskColorInput.value;
            this.liveApply();
        });
        const maskSlider = slider({
            min: 0, max: 1, step: 0.01, value: cfg.maskOpacity,
            defaultValue: 0.6,
            format: value => `${Math.round(value * 100)}%`,
            onInput: value => {
                cfg.maskOpacity = value;
                this.liveApply();
            },
        });
        const maskReset = el("span", {class: "mp4wp-reset", title: this.t("resetValue"), text: "↺"});
        maskReset.addEventListener("click", () => {
            maskColorInput.value = "#000000";
            cfg.maskColor = "#000000";
            this.liveApply();
        });
        const rateSlider = slider({
            min: 0.25, max: 2, step: 0.05, value: cfg.rate,
            defaultValue: 1,
            format: value => `${value.toFixed(2)}x`,
            onInput: value => {
                cfg.rate = value;
                this.liveApply();
            },
        });
        const blurSlider = slider({
            min: 0, max: 40, step: 1, value: cfg.blur,
            defaultValue: 0,
            format: value => `${Math.round(value)}px`,
            onInput: value => {
                cfg.blur = value;
                this.liveApply();
            },
        });
        const pageBgBtn = el("button", {class: "b3-button b3-button--outline", type: "button", text: t("pluginPageBgEdit")});
        pageBgBtn.addEventListener("click", () => this.openPageBgDialog());
        root.append(
            el("div", {class: "mp4wp-lib-row mp4wp-volume-row"},
                el("span", {class: "mp4wp-lib-pair"},
                    el("span", {class: "mp4wp-status", text: t("volume")}),
                    volumeSlider),
                el("span", {class: "mp4wp-lib-pair"},
                    el("span", {class: "mp4wp-status", text: t("rate")}),
                    rateSlider)),
            el("div", {class: "mp4wp-lib-row mp4wp-volume-row"},
                el("span", {class: "mp4wp-lib-pair"},
                    el("span", {class: "mp4wp-status", text: t("mask")}),
                    maskSlider),
                el("span", {class: "mp4wp-lib-pair"},
                    el("span", {class: "mp4wp-status", text: t("blur")}),
                    blurSlider)),
            el("div", {class: "mp4wp-lib-row mp4wp-volume-row"},
                el("span", {class: "mp4wp-lib-pair"},
                    el("span", {class: "mp4wp-status", text: t("maskColor")}),
                    maskColorInput,
                    maskReset),
                el("span", {class: "mp4wp-lib-pair"}, pageBgBtn)),
            el("div", {class: "mp4wp-lib-row"}, search, sortLabel),
            el("div", {class: "mp4wp-lib-row"}, chips),
            el("div", {class: "mp4wp-lib-row"}, cacheLabel, el("span", {class: "mp4wp-hint", text: t("cacheHint")}), limitWrap, this.cacheLabel, clearBtn),
            listsBar,
            grid
        );
        this.libraryGrid = grid;
        this.libraryRefresh = () => this.refreshLibraryGrid();
        this.refreshLibraryGrid();
        this.renderListsBar();
    }

    libraryFiles() {
        let files;
        if (this.scanResult) {
            files = this.scanResult.files.slice();
        } else {
            const cfg = this.config;
            files = (Array.isArray(cfg.playlist) ? cfg.playlist : []).map(file => {
                const meta = this.metaOf(file) || {};
                return {
                    name: basename(file),
                    path: file,
                    size: 0,
                    title: meta.title || basename(file),
                    rating: meta.rating || "unrated",
                    preview: meta.preview || "",
                    mtime: meta.mtime || 0,
                };
            });
        }
        if (this.listFilterId) {
            const target = this.lists.find(item => item.id === this.listFilterId);
            const allowed = new Set(target ? target.items : []);
            files = files.filter(item => allowed.has(item.path));
        }
        return files;
    }

    refreshLibraryGrid() {
        const grid = this.libraryGrid;
        if (!grid || !this.libraryRoot) {
            return;
        }
        this.stopThumbWork();
        grid.replaceChildren();
        const cfg = this.config;
        const files = this.libraryFiles();
        const allowed = new Set(Array.isArray(cfg.ratingFilter) && cfg.ratingFilter.length ? cfg.ratingFilter : ["everyone"]);
        const query = String(this.searchText || "").trim().toLowerCase();
        const visible = filterLibraryItems(files, allowed, query, cfg.sortByName);
        this.libraryItemMap = new Map(visible.map(item => [item.path, item]));
        if (!visible.length) {
            grid.append(el("div", {class: "mp4wp-empty", text: this.t(query ? "emptySearch" : "emptyByRating")}));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) {
                    continue;
                }
                const cover = entry.target;
                observer.unobserve(cover);
                const item = this.libraryItemMap.get(cover.dataset.path);
                if (item) {
                    this.enqueueThumb(cover, item);
                }
            }
        }, {root: grid, rootMargin: "240px"});
        this.libraryObserver = observer;
        for (const item of visible) {
            const active = item.path === cfg.file;
            const cover = el("div", {class: "mp4wp-card__cover"});
            cover.dataset.path = item.path;
            const card = el("div", {class: `mp4wp-card${active ? " mp4wp-card--on" : ""}`},
                cover,
                el("div", {class: "mp4wp-card__meta"},
                    el("span", {class: "mp4wp-card__title", text: item.title || item.name }),
                    el("span", {class: "mp4wp-card__tag", text: this.t(RATING_LABELS[item.rating || "unrated"])})));
            card.addEventListener("click", () => {
                cfg.file = item.path;
                cfg.enabled = true;
                cfg.paused = false;
                this.liveApply();
                this.markLibraryActive(item.path);
                if (typeof this.listRender === "function") {
                    this.listRender();
                }
            });
            card.addEventListener("contextmenu", event => this.openCardMenu(event, item));
            grid.append(card);
            observer.observe(cover);
        }
    }

    markLibraryActive(path) {
        const grid = this.libraryGrid;
        if (!grid) {
            return;
        }
        for (const card of grid.children) {
            const cover = card.querySelector && card.querySelector(".mp4wp-card__cover");
            if (cover) {
                card.classList.toggle("mp4wp-card--on", cover.dataset.path === path);
            }
        }
    }

    enqueueThumb(cover, item) {
        this.libraryQueue.push({cover, item});
        this.pumpThumbs();
    }

    pumpThumbs() {
        if (this.libraryActive >= 2) {
            return;
        }
        const job = this.libraryQueue.shift();
        if (!job) {
            return;
        }
        if (!this.libraryRoot || !job.cover.isConnected) {
            return;
        }
        this.libraryActive += 1;
        this.makeThumb(job.cover, job.item).catch(() => {}).finally(() => {
            this.libraryActive = Math.max(0, this.libraryActive - 1);
            this.pumpThumbs();
        });
    }

    async makeThumb(cover, item) {
        if (!cover.isConnected || !this.libraryRoot) {
            return;
        }
        await this.server.start();
        const key = item.path;
        const cached = this.thumbCache.get(key);
        if (cached) {
            cover.append(el("img", {src: cached, alt: ""}));
            return;
        }
        if (item.preview && this.fileExists(item.preview)) {
            const url = this.server.urlFor(item.preview);
            if (url) {
                const img = el("img", {src: url, alt: ""});
                img.addEventListener("error", () => {
                    img.remove();
                    this.makeVideoThumb(cover, item, key).catch(() => {});
                }, {once: true});
                cover.append(img);
                return;
            }
        }
        const file = this.thumbFile(key);
        if (file && this.fileExists(file)) {
            const url = this.server.urlFor(file);
            if (url) {
                cover.append(el("img", {src: url, alt: ""}));
                return;
            }
        }
        await this.makeVideoThumb(cover, item, key);
    }

    rememberThumb(key, data) {
        if (!this.config.thumbCache || !data) {
            return;
        }
        this.thumbCache.set(key, data);
        while (this.thumbCache.size > THUMB_MEMORY_LIMIT) {
            const first = this.thumbCache.keys().next().value;
            this.thumbCache.delete(first);
        }
        const file = this.thumbFile(key);
        const fs = nodeRequire("fs");
        if (!file || !fs) {
            return;
        }
        const base64 = String(data).split(",")[1] || "";
        if (!base64 || fs.existsSync(file)) {
            return;
        }
        fs.writeFile(file, base64, "base64", err => {
            if (err) {
                return;
            }
            try {
                const size = fs.statSync(file).size;
                this.thumbBytes = (this.thumbBytes || 0) + size;
                this.updateCacheLabel();
                const limit = Math.max(1, num(this.config.cacheLimitMB, 20)) * 1024 * 1024;
                if (this.thumbBytes > limit) {
                    this.pruneThumbCache();
                }
            } catch (e) {
                // 忽略
            }
        });
    }

    thumbDir() {
        if (this.thumbDirPath) {
            return this.thumbDirPath;
        }
        const os = nodeRequire("os");
        const path = nodeRequire("path");
        const fs = nodeRequire("fs");
        if (!os || !path || !fs) {
            return "";
        }
        const dir = path.join(os.tmpdir(), "siyuan-mp4wp-thumbs");
        try {
            fs.mkdirSync(dir, {recursive: true});
        } catch (e) {
            return "";
        }
        this.thumbDirPath = dir;
        return dir;
    }

    thumbFile(key) {
        const dir = this.thumbDir();
        const path = nodeRequire("path");
        const crypto = nodeRequire("crypto");
        if (!dir || !path || !crypto) {
            return "";
        }
        const hash = crypto.createHash("sha1").update(String(key)).digest("hex");
        return path.join(dir, `${hash}.jpg`);
    }

    scanCacheSize() {
        const fs = nodeRequire("fs");
        const path = nodeRequire("path");
        const dir = this.thumbDir();
        let total = 0;
        if (!fs || !path || !dir) {
            this.thumbBytes = 0;
            return 0;
        }
        try {
            for (const name of fs.readdirSync(dir)) {
                try {
                    total += fs.statSync(path.join(dir, name)).size;
                } catch (e) {
                    // 忽略单个文件
                }
            }
        } catch (e) {
            total = 0;
        }
        this.thumbBytes = total;
        return total;
    }

    updateCacheLabel() {
        if (!this.cacheLabel) {
            return;
        }
        this.cacheLabel.textContent = `${this.t("cacheSize")} ${formatSize(this.thumbBytes || 0)}`;
    }

    clearThumbCache() {
        this.thumbCache.clear();
        const fs = nodeRequire("fs");
        const path = nodeRequire("path");
        const dir = this.thumbDir();
        if (fs && path && dir) {
            try {
                for (const name of fs.readdirSync(dir)) {
                    try {
                        fs.unlinkSync(path.join(dir, name));
                    } catch (e) {
                        // 忽略
                    }
                }
            } catch (e) {
                // 忽略
            }
        }
        this.thumbBytes = 0;
        this.updateCacheLabel();
    }

    pruneThumbCache() {
        const limit = Math.max(1, num(this.config.cacheLimitMB, 20)) * 1024 * 1024;
        if ((this.thumbBytes || 0) <= limit) {
            this.updateCacheLabel();
            return;
        }
        const fs = nodeRequire("fs");
        const path = nodeRequire("path");
        const dir = this.thumbDir();
        if (!fs || !path || !dir) {
            return;
        }
        let entries = [];
        try {
            entries = fs.readdirSync(dir).map(name => {
                const full = path.join(dir, name);
                try {
                    const stat = fs.statSync(full);
                    return {full, size: stat.size, time: stat.mtimeMs};
                } catch (e) {
                    return null;
                }
            }).filter(Boolean);
        } catch (e) {
            entries = [];
        }
        entries.sort((a, b) => a.time - b.time);
        let total = entries.reduce((sum, item) => sum + item.size, 0);
        for (const item of entries) {
            if (total <= limit) {
                break;
            }
            try {
                fs.unlinkSync(item.full);
                total -= item.size;
            } catch (e) {
                // 忽略
            }
        }
        this.thumbBytes = Math.max(0, total);
        this.updateCacheLabel();
    }

    makeVideoThumb(cover, item, key) {
        return new Promise(resolve => {
            if (!cover.isConnected || !this.libraryRoot) {
                resolve();
                return;
            }
            const url = this.server.urlFor(item.path);
            if (!url) {
                resolve();
                return;
            }
            const video = document.createElement("video");
            video.muted = true;
            video.playsInline = true;
            video.preload = "auto";
            video.style.display = "none";
            this.libraryRoot.append(video);
            let settled = false;
            let timer = 0;
            const cleanup = () => {
                try {
                    video.pause();
                    video.removeAttribute("src");
                    video.load();
                } catch (e) {
                    // 忽略
                }
                video.remove();
            };
            this.libraryCleanup.push(cleanup);
            const finish = ok => {
                if (settled) {
                    return;
                }
                settled = true;
                clearTimeout(timer);
                if (ok && video.videoWidth && video.videoHeight) {
                    const width = 320;
                    const height = 180;
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext("2d");
                    const vw = video.videoWidth;
                    const vh = video.videoHeight;
                    const scale = Math.max(width / vw, height / vh);
                    const sw = width / scale;
                    const sh = height / scale;
                    try {
                        ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, width, height);
                        const data = canvas.toDataURL("image/jpeg", 0.72);
                        if (cover.isConnected) {
                            cover.append(el("img", {src: data, alt: ""}));
                        }
                        this.rememberThumb(key, data);
                    } catch (e) {
                        // 忽略绘制失败
                    }
                }
                cleanup();
                resolve();
            };
            timer = setTimeout(() => finish(false), 8000);
            video.addEventListener("loadedmetadata", () => {
                const duration = Number.isFinite(video.duration) ? video.duration : 0;
                const target = duration > 0 ? Math.min(2, duration * 0.1) : 0;
                try {
                    video.currentTime = target;
                } catch (e) {
                    finish(false);
                }
            }, {once: true});
            video.addEventListener("seeked", () => finish(true), {once: true});
            video.addEventListener("error", () => finish(false), {once: true});
            video.src = url;
        });
    }

    renderListsBar() {
        const bar = this.listsBarEl;
        if (!bar) {
            return;
        }
        bar.replaceChildren();
        const lists = this.lists;
        const add = el("button", {class: "b3-button b3-button--outline mp4wp-addlist", type: "button",
            text: lists.length ? "+" : this.t("listNew"), title: this.t("listNew")});
        add.addEventListener("click", () => this.openCreateListDialog());
        const undo = el("button", {class: "b3-button b3-button--text mp4wp-undolist", type: "button",
            text: this.t("listUndo"), title: this.t("listUndo")});
        undo.disabled = !this.listUndo.length;
        undo.addEventListener("click", () => this.undoDeleteList());
        bar.append(add, undo);
        for (const list of lists) {
            const active = this.listFilterId === list.id;
            const chip = el("span", {class: `mp4wp-list-chip${active ? " mp4wp-list-chip--on" : ""}`, title: list.name});
            chip.addEventListener("click", () => this.toggleListFilter(list.id));
            const name = el("span", {text: list.name});
            const close = el("span", {class: "mp4wp-list-chip__x", text: "×", title: this.t("listDelete")});
            close.addEventListener("click", event => {
                event.stopPropagation();
                this.deleteList(list.id);
            });
            chip.append(name, close);
            bar.append(chip);
        }
    }

    toggleListFilter(id) {
        const list = this.lists.find(item => item.id === id);
        if (!list) {
            return;
        }
        if (this.listFilterId === id) {
            this.listFilterId = null;
        } else {
            if (!list.items.length) {
                showMessage(this.t("listEmpty"));
                return;
            }
            this.listFilterId = id;
            const cfg = this.config;
            if (!list.items.includes(cfg.file)) {
                const next = list.items.find(item => this.fileExists(item) && this.ratingAllowed(item));
                if (next) {
                    cfg.file = next;
                    cfg.enabled = true;
                    cfg.paused = false;
                    this.liveApply();
                }
            }
        }
        this.renderListsBar();
        this.refreshLibraryGrid();
    }

    undoDeleteList() {
        const list = this.listUndo.pop();
        if (!list) {
            return;
        }
        if (!this.lists.some(item => item.id === list.id)) {
            this.lists.push(list);
        }
        this.writeListsFile(this.lists);
        this.renderListsBar();
        this.refreshLibraryGrid();
    }

    openCreateListDialog() {
        if (this.createListDialog) {
            return;
        }
        const dialog = new Dialog({
            title: this.t("listNew"),
            content: '<div class="b3-dialog__content mp4wp-newlist"></div>',
            width: "420px",
            destroyCallback: () => {
                this.createListDialog = null;
            },
        });
        this.createListDialog = dialog;
        const root = dialog.element.querySelector(".mp4wp-newlist");
        if (!root) {
            return;
        }
        const input = el("input", {class: "b3-text-field fn__block", type: "text", placeholder: this.t("listNamePlaceholder")});
        const ok = el("button", {class: "b3-button", type: "button", text: this.t("ok")});
        const cancel = el("button", {class: "b3-button b3-button--text", type: "button", text: this.t("cancel")});
        const submit = () => {
            const name = input.value.trim().slice(0, 40);
            if (!name) {
                showMessage(this.t("listNameEmpty"));
                return;
            }
            this.lists.push({
                id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                name,
                items: [],
            });
            this.writeListsFile(this.lists);
            this.renderListsBar();
            this.closeCreateListDialog();
        };
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                submit();
            }
        });
        ok.addEventListener("click", submit);
        cancel.addEventListener("click", () => this.closeCreateListDialog());
        root.append(input, el("div", {class: "fn__hr"}),
            el("div", {class: "fn__flex"}, el("div", {class: "fn__flex-1"}), cancel, el("div", {class: "fn__space"}), ok));
        setTimeout(() => input.focus(), 0);
    }

    closeCreateListDialog() {
        const dialog = this.createListDialog;
        this.createListDialog = null;
        if (dialog) {
            try {
                dialog.destroy();
            } catch (e) {
                // 忽略
            }
        }
    }

    deleteList(id) {
        const list = this.lists.find(item => item.id === id);
        if (!list) {
            return;
        }
        confirm("", this.t("listDeleteConfirm", list.name), () => {
            this.lists = this.lists.filter(item => item.id !== id);
            this.listUndo.push(list);
            if (this.listUndo.length > 5) {
                this.listUndo.shift();
            }
            this.writeListsFile(this.lists);
            if (this.listFilterId === id) {
                this.listFilterId = null;
            }
            this.renderListsBar();
            this.refreshLibraryGrid();
        });
    }

    addToList(id, file) {
        const list = this.lists.find(item => item.id === id);
        if (!list) {
            return;
        }
        if (!list.items.includes(file)) {
            list.items.push(file);
        }
        this.writeListsFile(this.lists);
        showMessage(this.t("listAdded", list.name));
        if (this.listFilterId === id) {
            this.refreshLibraryGrid();
        }
    }

    removeFromList(id, file) {
        const list = this.lists.find(item => item.id === id);
        if (!list) {
            return;
        }
        const index = list.items.indexOf(file);
        if (index >= 0) {
            list.items.splice(index, 1);
        }
        this.writeListsFile(this.lists);
        showMessage(this.t("listRemoved", list.name));
        if (this.listFilterId === id) {
            this.refreshLibraryGrid();
        }
    }

    openCardMenu(event, item) {
        event.preventDefault();
        event.stopPropagation();
        const menu = new Menu("mp4wp-card-menu");
        const lists = this.lists;
        if (lists.length) {
            menu.addItem({
                label: this.t("menuAddTo"),
                icon: "iconList",
                submenu: lists.map(list => ({
                    label: list.name,
                    click: () => this.addToList(list.id, item.path),
                })),
            });
        } else {
            menu.addItem({label: this.t("menuAddTo"), icon: "iconList", type: "readonly"});
        }
        const containing = lists.filter(list => list.items.includes(item.path));
        if (containing.length) {
            menu.addItem({
                label: this.t("menuRemove"),
                icon: "iconList",
                submenu: containing.map(list => ({
                    label: list.name,
                    click: () => this.removeFromList(list.id, item.path),
                })),
            });
        }
        menu.addSeparator();
        menu.addItem({label: this.t("menuRegen"), icon: "iconRefresh", click: () => this.regenerateThumb(item)});
        menu.addItem({label: this.t("menuClearOne"), icon: "iconTrashcan", click: () => this.clearOneThumb(item)});
        menu.addSeparator();
        menu.addItem({label: this.t("menuReveal"), icon: "iconFolder", click: () => this.revealInExplorer(item.path)});
        menu.addItem({label: this.t("menuCopyPath"), icon: "iconCopy", click: () => this.copyPath(item.path)});
        menu.open({x: event.clientX, y: event.clientY});
    }

    removeThumb(item) {
        const key = item.path;
        this.thumbCache.delete(key);
        const fs = nodeRequire("fs");
        const file = this.thumbFile(key);
        if (!fs || !file) {
            return;
        }
        try {
            if (fs.existsSync(file)) {
                const size = fs.statSync(file).size;
                fs.unlinkSync(file);
                this.thumbBytes = Math.max(0, (this.thumbBytes || 0) - size);
                this.updateCacheLabel();
            }
        } catch (e) {
            // 忽略
        }
    }

    clearOneThumb(item) {
        this.removeThumb(item);
        this.refreshLibraryGrid();
    }

    regenerateThumb(item) {
        this.removeThumb(item);
        this.refreshLibraryGrid();
    }

    revealInExplorer(file) {
        const cp = nodeRequire("child_process");
        const os = nodeRequire("os");
        if (!cp || !os) {
            showMessage(this.t("revealFailed"));
            return;
        }
        if (os.platform() !== "win32") {
            showMessage(this.t("winOnly"));
            return;
        }
        cp.execFile("explorer.exe", [`/select,${file}`], err => {
            if (err) {
                showMessage(this.t("revealFailed"));
            }
        });
    }

    copyPath(file) {
        const done = () => showMessage(this.t("pathCopied"));
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(file).then(done).catch(() => this.copyPathFallback(file, done));
            return;
        }
        this.copyPathFallback(file, done);
    }

    copyPathFallback(file, done) {
        const area = document.createElement("textarea");
        area.value = file;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.append(area);
        area.select();
        try {
            document.execCommand("copy");
            done();
        } catch (e) {
            showMessage(this.t("revealFailed"));
        }
        area.remove();
    }

    listsFile() {
        const os = nodeRequire("os");
        const path = nodeRequire("path");
        const fs = nodeRequire("fs");
        if (!os || !path || !fs) {
            return "";
        }
        const dir = path.join(os.homedir(), ".siyuan-mp4wp");
        try {
            fs.mkdirSync(dir, {recursive: true});
        } catch (e) {
            return "";
        }
        return path.join(dir, "lists.json");
    }

    readListsFile() {
        const fs = nodeRequire("fs");
        const file = this.listsFile();
        if (!fs || !file) {
            return [];
        }
        try {
            if (!fs.existsSync(file)) {
                return [];
            }
            return this.sanitizeLists(JSON.parse(fs.readFileSync(file, "utf8")));
        } catch (e) {
            return [];
        }
    }

    writeListsFile(lists) {
        const fs = nodeRequire("fs");
        const file = this.listsFile();
        if (!fs || !file) {
            return;
        }
        try {
            fs.writeFileSync(file, JSON.stringify(lists || [], null, 2), "utf8");
        } catch (e) {
            // 忽略
        }
    }

    sanitizeLists(raw) {
        if (!Array.isArray(raw)) {
            return [];
        }
        return raw.filter(item => item && typeof item.name === "string" && item.name.trim()).map(item => ({
            id: typeof item.id === "string" && item.id ? item.id : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            name: item.name.trim().slice(0, 40),
            items: Array.isArray(item.items) ? item.items.filter(p => typeof p === "string" && p) : [],
        }));
    }

    loadLocalLists() {
        let stored = this.readListsFile();
        if (!stored.length && Array.isArray(this.config.lists) && this.config.lists.length) {
            stored = this.sanitizeLists(this.config.lists);
            this.config.lists = [];
            this.writeListsFile(stored);
        }
        this.lists = stored;
    }

    libraryFile() {
        const os = nodeRequire("os");
        const path = nodeRequire("path");
        const fs = nodeRequire("fs");
        if (!os || !path || !fs) {
            return "";
        }
        const dir = path.join(os.homedir(), ".siyuan-mp4wp");
        try {
            fs.mkdirSync(dir, {recursive: true});
        } catch (e) {
            return "";
        }
        return path.join(dir, "library.json");
    }

    readLibraryFile() {
        const fs = nodeRequire("fs");
        const file = this.libraryFile();
        if (!fs || !file) {
            return null;
        }
        try {
            if (!fs.existsSync(file)) {
                return null;
            }
            const data = JSON.parse(fs.readFileSync(file, "utf8"));
            return {
                playlist: Array.isArray(data.playlist) ? data.playlist.filter(p => typeof p === "string" && p).slice(0, MAX_PLAYLIST) : [],
                metaMap: data.metaMap && typeof data.metaMap === "object" && !Array.isArray(data.metaMap) ? data.metaMap : {},
            };
        } catch (e) {
            return null;
        }
    }

    writeLibraryFile() {
        const fs = nodeRequire("fs");
        const file = this.libraryFile();
        if (!fs || !file) {
            return;
        }
        const payload = {playlist: this.config.playlist, metaMap: this.config.metaMap};
        fs.writeFile(file, JSON.stringify(payload), "utf8", () => {});
    }

    loadLocalLibrary() {
        const stored = this.readLibraryFile();
        if (stored) {
            this.config.playlist = stored.playlist;
            this.config.metaMap = stored.metaMap;
            return;
        }
        const hasLegacy = (Array.isArray(this.config.playlist) && this.config.playlist.length) ||
            (this.config.metaMap && Object.keys(this.config.metaMap).length);
        if (hasLegacy) {
            this.writeLibraryFile();
        }
    }

    openPageBgDialog() {
        if (this.disposed || this.pageBgDialog) {
            return;
        }
        const t = (key, ...args) => this.t(key, ...args);
        const source = Array.isArray(this.config.pluginPageBg) ? this.config.pluginPageBg : [];
        const draft = source.map(item => ({
            id: item.id,
            name: item.name || "",
            selector: item.selector,
            enabled: item.enabled !== false,
        }));
        const dialog = new Dialog({
            title: t("pluginPageBgTitle"),
            content: '<div class="b3-dialog__content mp4wp-pagebg-dialog"></div>',
            width: "360px",
            destroyCallback: () => {
                this.pageBgDialog = null;
                this.closePageBgItemDialog();
            },
        });
        this.pageBgDialog = dialog;
        const root = dialog.element.querySelector(".mp4wp-pagebg-dialog");
        if (!root) {
            return;
        }
        const listEl = el("div", {class: "mp4wp-pagebg-list"});
        const render = () => {
            listEl.replaceChildren();
            if (!draft.length) {
                listEl.append(el("div", {class: "mp4wp-pagebg-empty", text: t("pluginPageBgEmpty")}));
                return;
            }
            draft.forEach((item, index) => {
                const nameInput = el("input", {
                    class: "b3-text-field mp4wp-pagebg-row__name",
                    type: "text",
                    placeholder: t("pluginPageBgNamePlaceholder"),
                    title: item.selector,
                });
                nameInput.value = item.name || "";
                nameInput.addEventListener("input", () => {
                    item.name = nameInput.value.slice(0, 40);
                });
                const editBtn = el("span", {class: "mp4wp-pagebg-row__edit", title: t("pluginPageBgEditItem"), text: "✎"});
                editBtn.addEventListener("click", () => this.openPageBgItemDialog(draft, render, index));
                const sw = toggle(item.enabled !== false, value => {
                    item.enabled = value;
                });
                const del = el("span", {class: "mp4wp-pagebg-row__del", title: t("pluginPageBgDelete"), text: "×"});
                del.addEventListener("click", () => {
                    draft.splice(index, 1);
                    if (Array.isArray(this.config.pluginPageBg) && item.id) {
                        const saved = this.config.pluginPageBg.filter(entry => entry && entry.id !== item.id);
                        if (saved.length !== this.config.pluginPageBg.length) {
                            this.config.pluginPageBg = saved;
                            this.scheduleSave();
                            this.liveApply();
                        }
                    }
                    render();
                });
                listEl.append(el("div", {class: "mp4wp-pagebg-row"}, nameInput, editBtn, sw, del));
            });
        };
        const addBtn = el("button", {class: "b3-button b3-button--outline mp4wp-pagebg-add", type: "button", text: "+", title: t("pluginPageBgAdd")});
        addBtn.addEventListener("click", () => this.openPageBgItemDialog(draft, render, null));
        const cancelBtn = el("button", {class: "b3-button b3-button--text", type: "button", text: t("cancel")});
        cancelBtn.addEventListener("click", () => this.closePageBgDialog());
        const saveBtn = el("button", {class: "b3-button", type: "button", text: t("pluginPageBgSave")});
        saveBtn.addEventListener("click", () => {
            const items = [];
            draft.forEach((item, index) => {
                const selector = cleanCustomSelector(item.selector);
                if (!selector) {
                    return;
                }
                items.push({
                    id: item.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                    name: String(item.name || "").trim().slice(0, 40) || t("pluginPageBgName", index + 1),
                    selector,
                    enabled: item.enabled !== false,
                });
            });
            this.config.pluginPageBg = items.slice(0, MAX_PLUGIN_PAGE_BG);
            this.scheduleSave();
            this.liveApply();
            this.closePageBgDialog();
        });
        root.append(
            el("div", {class: "mp4wp-pagebg-head"},
                el("span", {class: "mp4wp-pagebg-head__title", text: t("pluginPageBgTitle")}),
                addBtn),
            listEl,
            el("div", {class: "mp4wp-pagebg-foot"}, cancelBtn, saveBtn));
        render();
    }

    closePageBgDialog() {
        const dialog = this.pageBgDialog;
        this.pageBgDialog = null;
        if (dialog) {
            try {
                dialog.destroy();
            } catch (e) {
                // 忽略
            }
        }
    }

    openPageBgItemDialog(draft, onChange, editIndex) {
        if (this.disposed || this.pageBgItemDialog) {
            return;
        }
        const t = (key, ...args) => this.t(key, ...args);
        const editing = typeof editIndex === "number" && !!draft[editIndex];
        const dialog = new Dialog({
            title: t(editing ? "pluginPageBgEditItem" : "pluginPageBgAdd"),
            content: '<div class="b3-dialog__content mp4wp-pagebg-add-dialog"></div>',
            width: "380px",
            destroyCallback: () => {
                this.pageBgItemDialog = null;
            },
        });
        this.pageBgItemDialog = dialog;
        const root = dialog.element.querySelector(".mp4wp-pagebg-add-dialog");
        if (!root) {
            return;
        }
        const input = el("textarea", {
            class: "b3-text-field mp4wp-pagebg-add-input",
            rows: "3",
            placeholder: t("pluginPageBgPlaceholder"),
            spellcheck: "false",
        });
        input.style.fontFamily = "var(--b3-font-family-code, monospace)";
        input.style.fontSize = "12px";
        input.style.resize = "vertical";
        if (editing) {
            input.value = draft[editIndex].selector || "";
        }
        const hint = el("div", {class: "mp4wp-hint", text: t("pluginPageBgSelectorHint")});
        const cancelBtn = el("button", {class: "b3-button b3-button--text", type: "button", text: t("cancel")});
        const okBtn = el("button", {class: "b3-button", type: "button", text: t("pluginPageBgConfirm")});
        const submit = () => {
            const parsed = parseSelectorInput(input.value);
            const selector = parsed.selector;
            if (!selector) {
                showMessage(parsed.html ? t("pluginPageBgUnrecognized") : t("pluginPageBgEmptySelector"));
                input.focus();
                return;
            }
            if (!isValidCustomSelector(selector)) {
                showMessage(t("pluginPageBgInvalid"));
                input.focus();
                return;
            }
            if (draft.some((item, index) => index !== editIndex && cleanCustomSelector(item.selector) === selector)) {
                showMessage(t("pluginPageBgDuplicate"));
                input.focus();
                return;
            }
            if (!editing && draft.length >= MAX_PLUGIN_PAGE_BG) {
                showMessage(t("pluginPageBgLimit", MAX_PLUGIN_PAGE_BG));
                return;
            }
            let matchCount = 0;
            try {
                matchCount = document.querySelectorAll(selector).length;
            } catch (e) {
                matchCount = 0;
            }
            if (editing) {
                draft[editIndex].selector = selector;
            } else {
                draft.push({
                    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                    name: t("pluginPageBgName", draft.length + 1),
                    selector,
                    enabled: true,
                });
            }
            this.closePageBgItemDialog();
            if (typeof onChange === "function") {
                onChange();
            }
            showMessage(matchCount > 0 ? t("pluginPageBgMatchCount", matchCount) : t("pluginPageBgMatchNone"));
        };
        input.addEventListener("keydown", event => {
            if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
                event.preventDefault();
                submit();
            }
        });
        okBtn.addEventListener("click", submit);
        cancelBtn.addEventListener("click", () => this.closePageBgItemDialog());
        root.append(input, hint, el("div", {class: "mp4wp-pagebg-foot"}, cancelBtn, okBtn));
        setTimeout(() => {
            input.focus();
            input.select();
        }, 0);
    }

    closePageBgItemDialog() {
        const dialog = this.pageBgItemDialog;
        this.pageBgItemDialog = null;
        if (dialog) {
            try {
                dialog.destroy();
            } catch (e) {
                // 忽略
            }
        }
    }

    openSetting() {
        if (this.disposed) {
            return;
        }
        const cfg = this.config;
        const t = (key, ...args) => this.t(key, ...args);
        const setting = new Setting({
            width: "min(1080px, 94vw)",
            height: "min(700px, 86vh)",
            confirmCallback: () => this.flushSave(),
        });
        this.setting = setting;
        const section = key => setting.addItem({title: t(key), createActionElement: () => el("span", {class: "mp4wp-sec-mark"})});

        section("secWallpaper");
        setting.addItem({
            title: t("enable"),
            description: t("enableHint"),
            createActionElement: () => toggle(cfg.enabled, value => {
                cfg.enabled = value;
                if (value && !cfg.file) {
                    const list = this.validPlaylist();
                    if (list.length) {
                        cfg.file = list[0];
                        cfg.paused = false;
                    }
                }
                this.liveApply();
            }),
        });

        setting.addItem({
            title: t("showTopBar"),
            description: t("showTopBarHint"),
            createActionElement: () => toggle(cfg.showTopBar, value => {
                cfg.showTopBar = value;
                if (value) {
                    this.addTopBarButton();
                } else {
                    this.removeTopBar();
                }
                this.scheduleSave();
            }),
        });

        const makeDirInput = (value, onChange) => {
            const input = el("textarea", {class: "b3-text-field", rows: "2", spellcheck: "false"});
            input.style.fontFamily = "inherit";
            input.style.fontSize = "13px";
            input.value = value || "";
            input.addEventListener("input", () => {
                onChange(input.value);
                this.scheduleSave();
            });
            return input;
        };
        setting.addItem({
            title: t("weDirLabel"),
            description: t("weDirHint"),
            createActionElement: () => makeDirInput(cfg.weDir, value => {
                cfg.weDir = value;
            }),
        });
        setting.addItem({
            title: t("weDirExample"),
            createActionElement: () => {
                const box = el("div", {class: "mp4wp-hint mp4wp-examples"});
                for (const line of String(t("weDirExamples")).split(/\\n|\r?\n/)) {
                    if (line.trim()) {
                        box.append(el("div", {text: line}));
                    }
                }
                return box;
            },
        });
        setting.addItem({
            title: t("customDirLabel"),
            description: t("customDirHint"),
            createActionElement: () => makeDirInput(cfg.customDir, value => {
                cfg.customDir = value;
            }),
        });

        const statusEl = el("div", {class: "mp4wp-status"});
        const scanBtn = el("button", {class: "b3-button b3-button--outline", type: "button", text: t("scan")});
        setting.addItem({
            title: t("rescan"),
            createActionElement: () => el("div", {class: "mp4wp-actions"}, statusEl, scanBtn),
        });

        this.searchText = this.searchText || "";
        const searchInput = el("input", {class: "b3-text-field", type: "search", placeholder: t("searchPlaceholder")});
        searchInput.value = this.searchText;
        searchInput.addEventListener("input", () => {
            this.searchText = searchInput.value;
            if (this.settingsSearchTimer) {
                clearTimeout(this.settingsSearchTimer);
            }
            this.settingsSearchTimer = setTimeout(() => {
                this.settingsSearchTimer = null;
                renderList();
                if (typeof this.libraryRefresh === "function") {
                    this.libraryRefresh();
                }
            }, SEARCH_DEBOUNCE_MS);
        });
        setting.addItem({title: t("searchLabel"), createActionElement: () => searchInput});
        setting.addItem({
            title: t("sortByName"),
            createActionElement: () => toggle(cfg.sortByName, value => {
                cfg.sortByName = value;
                renderList();
                if (typeof this.libraryRefresh === "function") {
                    this.libraryRefresh();
                }
                this.scheduleSave();
            }),
        });

        const listEl = el("div", {class: "mp4wp-lib"});
        const renderList = () => {
            listEl.replaceChildren();
            const result = this.scanResult;
            let files = [];
            let badDirs = [];
            let truncated = false;
            if (result) {
                files = result.files;
                badDirs = result.badDirs || [];
                truncated = !!result.truncated;
            } else if (cfg.playlist.length) {
                files = cfg.playlist.map(file => ({
                    name: basename(file),
                    path: file,
                    size: 0,
                    title: this.titleOfFile(file),
                    rating: this.ratingOfFile(file),
                }));
            }
            if (!files.length) {
                const bad = badDirs.length ? ` ${t("badDirs", badDirs.join(", "))}` : "";
                listEl.append(el("div", {class: "mp4wp-empty", text: t("scanEmpty") + bad}));
                return;
            }
            const allowed = new Set(Array.isArray(cfg.ratingFilter) && cfg.ratingFilter.length ? cfg.ratingFilter : ["everyone"]);
            const query = String(this.searchText || "").trim().toLowerCase();
            const visible = filterLibraryItems(files, allowed, query, cfg.sortByName);
            if (!visible.length) {
                listEl.append(el("div", {class: "mp4wp-empty", text: query ? t("emptySearch") : t("emptyByRating")}));
            } else {
                for (const tier of RATING_TIERS) {
                    const group = visible.filter(item => (item.rating || "unrated") === tier);
                    if (!group.length) {
                        continue;
                    }
                    listEl.append(el("div", {class: "mp4wp-group", text: `${t(RATING_LABELS[tier])} · ${group.length}`}));
                    for (const item of group) {
                        const active = item.path === cfg.file;
                        const node = el("div", {class: `mp4wp-item${active ? " mp4wp-item--on" : ""}`},
                            el("span", {class: "mp4wp-name", text: item.title || item.name}),
                            el("span", {class: "mp4wp-size", text: active ? t("inUse") : formatSize(item.size)}));
                        node.addEventListener("click", () => {
                            cfg.file = item.path;
                            cfg.enabled = true;
                            cfg.paused = false;
                            this.liveApply();
                            renderList();
                        });
                        listEl.append(node);
                    }
                }
            }
            if (truncated) {
                listEl.append(el("div", {class: "mp4wp-hint", text: t("scanTruncated", MAX_FILES)}));
            }
            if (badDirs.length) {
                listEl.append(el("div", {class: "mp4wp-hint", text: t("badDirs", badDirs.join(", "))}));
            }
        };
        this.listRender = renderList;
        scanBtn.addEventListener("click", () => {
            scanBtn.setAttribute("disabled", "disabled");
            statusEl.textContent = t("scanning");
            setTimeout(async () => {
                if (this.disposed) {
                    return;
                }
                const result = await this.scanNow(false);
                scanBtn.removeAttribute("disabled");
                statusEl.textContent = result ? t("scanResult", result.files.length) : "";
                renderList();
            }, 0);
        });
        renderList();
        setting.addItem({title: t("library"), createActionElement: () => listEl});
        setting.addItem({
            title: t("libraryButton"),
            createActionElement: () => {
                const btn = el("button", {class: "b3-button b3-button--outline", type: "button", text: t("libraryOpen")});
                btn.addEventListener("click", () => this.openLibrary());
                return btn;
            },
        });

        setting.addItem({
            title: t("ratingTitle"),
            description: t("ratingHint"),
            createActionElement: () => {
                const wrap = el("div", {class: "mp4wp-rating"});
                for (const tier of RATING_TIERS) {
                    const box = el("input", {class: "b3-switch", type: "checkbox"});
                    box.checked = cfg.ratingFilter.includes(tier);
                    box.addEventListener("change", () => {
                        this.toggleRating(tier, box.checked);
                        box.checked = cfg.ratingFilter.includes(tier);
                    });
                    wrap.append(el("label", {class: "mp4wp-rating__item"}, box, el("span", {text: t(RATING_LABELS[tier])})));
                }
                return wrap;
            },
        });

        section("secFilter");
        setting.addItem({
            title: t("blur"),
            createActionElement: () => slider({
                min: 0, max: 40, step: 1, value: cfg.blur,
                defaultValue: 0,
                format: value => `${Math.round(value)}px`,
                onInput: value => {
                    cfg.blur = value;
                    this.liveApply();
                },
            }),
        });
        setting.addItem({
            title: t("brightness"),
            createActionElement: () => slider({
                min: 0.4, max: 1.6, step: 0.01, value: cfg.brightness,
                defaultValue: 1,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.brightness = value;
                    this.liveApply();
                },
            }),
        });
        setting.addItem({
            title: t("contrast"),
            createActionElement: () => slider({
                min: 0.4, max: 2, step: 0.01, value: cfg.contrast,
                defaultValue: 1,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.contrast = value;
                    this.liveApply();
                },
            }),
        });
        setting.addItem({
            title: t("saturation"),
            createActionElement: () => slider({
                min: 0, max: 2, step: 0.01, value: cfg.saturation,
                defaultValue: 1,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.saturation = value;
                    this.liveApply();
                },
            }),
        });
        section("secLayout");
        const fitSelect = el("select", {class: "b3-select"});
        for (const [value, label] of [
            ["cover", t("fitCover")],
            ["contain", t("fitContain")],
            ["none", t("fitNone")],
            ["fill", t("fitFill")],
        ]) {
            const option = el("option", {value, text: label});
            if (cfg.fit === value) {
                option.selected = true;
            }
            fitSelect.append(option);
        }
        fitSelect.addEventListener("change", () => {
            cfg.fit = fitSelect.value;
            this.liveApply();
        });
        setting.addItem({title: t("fit"), createActionElement: () => fitSelect});
        setting.addItem({
            title: t("flipX"),
            createActionElement: () => toggle(cfg.flipX, value => {
                cfg.flipX = value;
                this.liveApply();
            }),
        });
        setting.addItem({
            title: t("positionX"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.01, value: cfg.positionX,
                defaultValue: 0.5,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.positionX = value;
                    this.liveApply();
                },
            }),
        });
        setting.addItem({
            title: t("positionY"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.01, value: cfg.positionY,
                defaultValue: 0.5,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.positionY = value;
                    this.liveApply();
                },
            }),
        });
        setting.addItem({
            title: t("zoom"),
            createActionElement: () => slider({
                min: 0.5, max: 1.5, step: 0.01, value: cfg.zoom,
                defaultValue: 1,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.zoom = value;
                    this.liveApply();
                },
            }),
        });

        section("secMask");
        const colorInput = el("input", {class: "b3-text-field", type: "color"});
        colorInput.style.width = "48px";
        colorInput.style.padding = "2px";
        colorInput.value = /^#[0-9a-f]{6}$/i.test(cfg.maskColor) ? cfg.maskColor : "#000000";
        colorInput.addEventListener("input", () => {
            cfg.maskColor = colorInput.value;
            this.liveApply();
        });
        setting.addItem({title: t("maskColor"), createActionElement: () => {
            const wrap = el("div", {style: "display:flex;align-items:center;gap:4px;"}, colorInput);
            const reset = el("span", {class: "mp4wp-reset", title: t("resetValue"), text: "↺"});
            reset.addEventListener("click", () => {
                colorInput.value = "#000000";
                cfg.maskColor = "#000000";
                this.liveApply();
            });
            wrap.append(reset);
            return wrap;
        }});

        setting.addItem({
            title: t("mask"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.01, value: cfg.maskOpacity,
                defaultValue: 0.6,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.maskOpacity = value;
                    this.liveApply();
                },
            }),
        });

        setting.addItem({
            title: t("uiLight"),
            description: t("uiHint"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.05, value: cfg.uiStrengthLight,
                defaultValue: 0,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.uiStrengthLight = value;
                    this.liveApply();
                },
            }),
        });

        setting.addItem({
            title: t("uiDark"),
            description: t("uiHint"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.05, value: cfg.uiStrengthDark,
                defaultValue: 0,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.uiStrengthDark = value;
                    this.liveApply();
                },
            }),
        });

        setting.addItem({
            title: t("dockOpacity"),
            description: t("dockOpacityHint"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.05, value: cfg.dockOpacity,
                defaultValue: 0,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.dockOpacity = value;
                    this.liveApply();
                },
            }),
        });

        section("secPlayback");
        setting.addItem({
            title: t("rate"),
            createActionElement: () => slider({
                min: 0.25, max: 2, step: 0.05, value: cfg.rate,
                defaultValue: 1,
                format: value => `${value.toFixed(2)}x`,
                onInput: value => {
                    cfg.rate = value;
                    this.liveApply();
                },
            }),
        });

        setting.addItem({
            title: t("secSound"),
            createActionElement: () => slider({
                min: 0, max: 1, step: 0.05, value: cfg.volume,
                defaultValue: 0,
                format: value => `${Math.round(value * 100)}%`,
                onInput: value => {
                    cfg.volume = value;
                    cfg.muted = value <= 0;
                    this.liveApply();
                },
            }),
        });

        section("secPower");
        setting.addItem({
            title: t("pauseOnBlur"),
            createActionElement: () => toggle(cfg.pauseOnBlur, value => {
                cfg.pauseOnBlur = value;
                if (!value) {
                    this.blurPaused = false;
                    this.syncPlayback();
                }
                this.scheduleSave();
            }),
        });
        setting.addItem({
            title: t("pauseHidden"),
            createActionElement: () => toggle(cfg.pauseHidden, value => {
                cfg.pauseHidden = value;
                this.hiddenPaused = value && document.visibilityState === "hidden";
                this.syncPlayback();
                this.scheduleSave();
            }),
        });
        setting.addItem({
            title: t("pauseOnBattery"),
            createActionElement: () => toggle(cfg.pauseOnBattery, value => {
                cfg.pauseOnBattery = value;
                if (value) {
                    this.initBattery();
                } else {
                    this.releaseBattery();
                    this.batteryPaused = false;
                    this.syncPlayback();
                }
                this.scheduleSave();
            }),
        });
        setting.addItem({
            title: t("startPaused"),
            createActionElement: () => toggle(cfg.startPaused, value => {
                cfg.startPaused = value;
                this.scheduleSave();
            }),
        });

        section("secPerf");
        setting.addItem({
            title: t("perfEnable"),
            createActionElement: () => toggle(cfg.perfMonitor, value => {
                cfg.perfMonitor = value;
                if (value) {
                    this.startPerf();
                } else {
                    this.stopPerf();
                }
                this.scheduleSave();
            }),
        });
        this.perf.nodes = null;
        if (cfg.perfMonitor) {
            this.startPerf();
        }

        section("secOther");
        setting.addItem({
            title: t("fadeIn"),
            description: t("fadeInHint"),
            createActionElement: () => toggle(cfg.fadeIn, value => {
                cfg.fadeIn = value;
                this.scheduleSave();
                this.liveApply();
            }),
        });
        setting.addItem({
            title: t("quoteBlur"),
            description: t("quoteBlurHint"),
            createActionElement: () => toggle(cfg.quoteBlur, value => {
                cfg.quoteBlur = value;
                this.liveApply();
            }),
        });
        setting.addItem({
            title: t("fixedHeaderMask"),
            description: t("fixedHeaderMaskHint"),
            createActionElement: () => toggle(cfg.fixedHeaderMask, value => {
                cfg.fixedHeaderMask = value;
                this.liveApply();
            }),
        });
        setting.addItem({
            title: t("pluginPageBg"),
            description: t("pluginPageBgHint"),
            createActionElement: () => {
                const btn = el("button", {class: "b3-button b3-button--outline", type: "button", text: t("pluginPageBgEdit")});
                btn.addEventListener("click", () => this.openPageBgDialog());
                return btn;
            },
        });

        section("note");
        setting.addItem({
            title: "",
            createActionElement: () => el("div", {class: "mp4wp-hint mp4wp-note", text: t("hint")}),
        });

        setting.open(t("panelTitle"));
    }

    onunload() {
        if (this.saveTimer) {
            clearTimeout(this.saveTimer);
            this.saveTimer = null;
        }
        if (!this.disposed) {
            try {
                const pending = this.saveData(CONFIG_FILE, Object.assign({}, this.config, {playlist: [], metaMap: {}, lists: []}));
                if (pending && typeof pending.catch === "function") {
                    pending.catch(() => {});
                }
            } catch (e) {
                // 忽略卸载时的保存异常
            }
        }
        this.disposed = true;
        document.removeEventListener("visibilitychange", this.onVisibility);
        window.removeEventListener("blur", this.onWindowBlur);
        window.removeEventListener("focus", this.onWindowFocus);
        window.removeEventListener("pointerdown", this.onAudioUnlock, true);
        window.removeEventListener("keydown", this.onAudioUnlock, true);
        window.removeEventListener("beforeunload", this.onBeforeUnload);
        if (this.battery) {
            this.releaseBattery();
        }
        this.stopPerf();
        this.removeTopBar();
        this.closeLibrary();
        this.closePageBgDialog();
        this.closePageBgItemDialog();
        for (const timer of this.autoPlayTimers) {
            clearTimeout(timer);
        }
        this.autoPlayTimers = [];
        this.setting = null;
        this.listRender = null;
        this.cacheLabel = null;
        if (this.settingsSearchTimer) {
            clearTimeout(this.settingsSearchTimer);
            this.settingsSearchTimer = null;
        }
        if (this.librarySearchTimer) {
            clearTimeout(this.librarySearchTimer);
            this.librarySearchTimer = null;
        }
        this.layer.unmount();
        this.server.stop();
    }
};
