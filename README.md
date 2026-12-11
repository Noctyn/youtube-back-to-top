# YouTube Back to Top

一个轻量级的油猴（Tampermonkey / Violentmonkey）用户脚本，用于在 YouTube 视频播放页右下角添加一个与原生 UI 风格高度一致的「回到顶部」悬浮按钮。

## ✨ 特性

- **原生视觉风格**：直接复用 YouTube 官方 CSS 变量（`--yt-spec-*`），自动适配浅色与深色模式，并配有原生风格 Tooltip 与悬停微动效。
- **SPA 路由无缝切换**：同时监听 YouTube 的 `yt-navigate-finish`、`popstate` 与 `window.onurlchange`，仅在视频播放页（`/watch`）生效，切换首页/频道页自动隐藏。
- **智能显隐**：页面向下滚动超过阈值后平滑浮现；进入视频全屏模式时自动隐藏，不遮挡画面。
- **安全与性能**：
  - 全程使用 `document.createElement` / `createElementNS` 构建 DOM 与 SVG，完全兼容 YouTube 严格的 Trusted Types CSP 策略。
  - 使用 `requestAnimationFrame` + `passive` 滚动监听，保持页面滚动流畅。
  - 尊重系统 `prefers-reduced-motion` 设置，并支持键盘焦点与无障碍属性（`aria-label` / `tabindex`）。

## 📦 安装方式

### 方式一：一键安装（推荐）

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/) 扩展。
   > Chrome / Edge 用户请确保已在扩展详情页开启「允许运行用户脚本」（或开发者模式）。
2. 点击下方链接即可直接拉起扩展安装页面：
   - 👉 **[点击安装 `youtube-back-to-top.user.js`](https://raw.githubusercontent.com/Noctyn/youtube-back-to-top/main/youtube-back-to-top.user.js)**

### 方式二：手动安装

1. 打开 [youtube-back-to-top.user.js](./youtube-back-to-top.user.js) 并复制全部内容。
2. 打开 Tampermonkey 管理面板 → **添加新脚本** → 粘贴代码并保存（`Ctrl + S`）。

## ⚙️ 自定义配置

可以在脚本顶部的 `CONFIG` 对象中按需调整参数：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `scrollThreshold` | `300` | 页面向下滚动超过多少像素后显示按钮 |
| `bottomOffset` | `24` | 按钮距离视口底部的距离（px） |
| `rightOffset` | `24` | 按钮距离视口右侧的距离（px） |
| `buttonSize` | `44` | 圆形按钮的直径（px） |
| `tooltipText` | `'回到顶部'` | 鼠标悬停时显示的提示文案 |

## 🔒 权限说明

- `@match https://www.youtube.com/*`：仅在 YouTube 站点运行，确保从首页 SPA 跳转至视频页时也能正常触发。
- `@grant GM_addStyle`：向页面注入按钮所需的 CSS 样式。
- `@grant window.onurlchange`：辅助监听单页应用 URL 变化。
- `@noframes`：避免在直播聊天室等嵌套 `iframe` 中重复注入按钮。

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
