// ==UserScript==
// @name         YouTube 视频页回到顶部按钮
// @namespace    https://github.com/Noctyn/youtube-back-to-top
// @version      1.0.0
// @description  在 YouTube 视频播放页右下角添加一个与原生 UI 风格一致的“回到顶部”悬浮按钮，支持深色/浅色主题自适应与 SPA 路由切换。
// @author       Noctyn
// @homepageURL  https://github.com/Noctyn/youtube-back-to-top
// @supportURL   https://github.com/Noctyn/youtube-back-to-top/issues
// @updateURL    https://raw.githubusercontent.com/Noctyn/youtube-back-to-top/main/youtube-back-to-top.user.js
// @downloadURL  https://raw.githubusercontent.com/Noctyn/youtube-back-to-top/main/youtube-back-to-top.user.js
// @match        https://www.youtube.com/*
// @icon         https://www.youtube.com/favicon.ico
// @grant        GM_addStyle
// @grant        window.onurlchange
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    // ==================== 可自定义配置 ====================
    const CONFIG = {
        scrollThreshold: 300,   // 页面向下滚动超过多少像素后显示按钮
        bottomOffset: 24,       // 距离视口底部的距离 (px)
        rightOffset: 24,        // 距离视口右侧的距离 (px)
        buttonSize: 44,         // 按钮直径 (px)
        tooltipText: '回到顶部', // 悬停提示文字
    };

    const BUTTON_ID = 'yt-native-back-to-top-btn';
    const SVG_NS = 'http://www.w3.org/2000/svg';

    // 避免重复注入
    if (document.getElementById(BUTTON_ID)) return;

    // ==================== 注入原生风格样式 ====================
    GM_addStyle(`
        #${BUTTON_ID} {
            position: fixed;
            right: ${CONFIG.rightOffset}px;
            bottom: ${CONFIG.bottomOffset}px;
            z-index: 2020;

            width: ${CONFIG.buttonSize}px;
            height: ${CONFIG.buttonSize}px;
            padding: 0;
            margin: 0;
            border-radius: 50%;
            border: 1px solid var(--yt-spec-10-percent-layer, rgba(0, 0, 0, 0.1));

            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            outline: none;
            user-select: none;
            -webkit-tap-highlight-color: transparent;

            background-color: var(--yt-spec-raised-background, #ffffff);
            color: var(--yt-spec-text-primary, #0f0f0f);
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08);

            /* 显隐过渡动画 */
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: translateY(12px) scale(0.92);
            transition:
                opacity 0.2s cubic-bezier(0.05, 0, 0, 1),
                transform 0.2s cubic-bezier(0.05, 0, 0, 1),
                visibility 0.2s,
                background-color 0.15s ease,
                box-shadow 0.15s ease;
        }

        /* 深色模式下加深阴影以保持层次感 */
        html[dark] #${BUTTON_ID} {
            background-color: var(--yt-spec-raised-background, #212121);
            color: var(--yt-spec-text-primary, #f1f1f1);
            border-color: var(--yt-spec-10-percent-layer, rgba(255, 255, 255, 0.12));
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45), 0 1px 4px rgba(0, 0, 0, 0.3);
        }

        #${BUTTON_ID}.is-visible {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translateY(0) scale(1);
        }

        #${BUTTON_ID}:hover {
            background-color: #f2f2f2;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
        }

        html[dark] #${BUTTON_ID}:hover {
            background-color: #383838;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
        }

        #${BUTTON_ID}:active {
            transform: translateY(0) scale(0.94);
        }

        #${BUTTON_ID}:focus-visible {
            outline: 2px solid var(--yt-spec-call-to-action, #3ea6ff);
            outline-offset: 2px;
        }

        /* 图标样式与悬停微动效 */
        #${BUTTON_ID} .yt-btt-icon {
            width: 22px;
            height: 22px;
            display: block;
            transition: transform 0.18s cubic-bezier(0.05, 0, 0, 1);
        }

        #${BUTTON_ID}:hover .yt-btt-icon {
            transform: translateY(-1.5px);
        }

        /* YouTube 原生风格 Tooltip */
        #${BUTTON_ID}::before {
            content: attr(data-tooltip);
            position: absolute;
            right: 0;
            bottom: calc(100% + 10px);
            white-space: nowrap;
            pointer-events: none;

            padding: 6px 8px;
            border-radius: 4px;
            background-color: rgba(97, 97, 97, 0.92);
            color: #ffffff;
            font-family: "Roboto", "YouTube Sans", "Arial", sans-serif;
            font-size: 12px;
            font-weight: 400;
            line-height: 1.2;

            opacity: 0;
            transform: translateY(4px);
            transition: opacity 0.15s ease, transform 0.15s ease;
        }

        html[dark] #${BUTTON_ID}::before {
            background-color: rgba(63, 63, 63, 0.95);
        }

        #${BUTTON_ID}:hover::before,
        #${BUTTON_ID}:focus-visible::before {
            opacity: 1;
            transform: translateY(0);
        }

        /* 尊重用户的减少动态效果偏好 */
        @media (prefers-reduced-motion: reduce) {
            #${BUTTON_ID},
            #${BUTTON_ID} .yt-btt-icon,
            #${BUTTON_ID}::before {
                transition: none !important;
            }
        }
    `);

    // ==================== 创建按钮 DOM（兼容 YouTube Trusted Types） ====================
    function createButton() {
        const btn = document.createElement('button');
        btn.id = BUTTON_ID;
        btn.type = 'button';
        btn.setAttribute('aria-label', CONFIG.tooltipText);
        btn.setAttribute('aria-hidden', 'true');
        btn.setAttribute('tabindex', '-1');
        btn.setAttribute('data-tooltip', CONFIG.tooltipText);

        // 使用 createElementNS 构建 SVG，避免触发 YouTube 的 TrustedHTML 策略报错
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'yt-btt-icon');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');

        const line = document.createElementNS(SVG_NS, 'path');
        line.setAttribute('d', 'M12 19V5');

        const arrow = document.createElementNS(SVG_NS, 'path');
        arrow.setAttribute('d', 'M5.5 11.5L12 5l6.5 6.5');

        svg.appendChild(line);
        svg.appendChild(arrow);
        btn.appendChild(svg);

        btn.addEventListener('click', () => {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
            });
            btn.blur();
        });

        return btn;
    }

    const button = createButton();
    if (document.body) {
        document.body.appendChild(button);
    }

    // ==================== 状态控制（路由 / 滚动 / 全屏） ====================
    function isWatchPage() {
        return location.pathname === '/watch';
    }

    let isCurrentlyVisible = false;

    function updateVisibility() {
        const shouldShow =
            isWatchPage() &&
            !document.fullscreenElement &&
            window.scrollY > CONFIG.scrollThreshold;

        if (shouldShow === isCurrentlyVisible) return;
        isCurrentlyVisible = shouldShow;

        button.classList.toggle('is-visible', shouldShow);
        button.setAttribute('aria-hidden', String(!shouldShow));
        button.setAttribute('tabindex', shouldShow ? '0' : '-1');
    }

    // 使用 rAF 节流滚动监听
    let rafId = null;
    function scheduleUpdate() {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
            rafId = null;
            updateVisibility();
        });
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    document.addEventListener('fullscreenchange', updateVisibility);

    // 监听 YouTube SPA 路由切换
    window.addEventListener('yt-navigate-finish', updateVisibility);
    window.addEventListener('popstate', updateVisibility);
    if (window.onurlchange === null) {
        window.addEventListener('urlchange', updateVisibility);
    }

    // 初始化检查
    updateVisibility();
})();
