// src/visibility/pages.ts v2.3.5
// 全站页面识别：路由 -> 页面类型、页面标签、页面 class 同步、SPA 路由变化监听。

import type { PageScope, PageType } from './types';
import logger from '../utils/logger';

interface PageRoute {
  type: PageType;
  test: RegExp;
}

/** 路由匹配表：从上到下命中即返回，越具体的路由越靠前 */
const PAGE_ROUTES: PageRoute[] = [
  { type: 'video', test: /^\/video\/[^/]+/ },
  { type: 'note', test: /^\/note\/[^/]+/ },
  { type: 'live', test: /^\/live\/[^/]+/ },
  { type: 'liveList', test: /^\/live\/?$/ },
  { type: 'user', test: /^\/user\/[^/]+/ },
  { type: 'search', test: /^\/search/i },
  { type: 'message', test: /^\/(?:message|im|chat)(?:\/|$)/i },
  { type: 'music', test: /^\/music\/[^/]+/ },
  { type: 'topic', test: /^\/(?:hashtag|topic|challenge)\//i },
  { type: 'mall', test: /^\/(?:mall|ecom|shop|product|order)(?:\/|$)/i },
  { type: 'creator', test: /^\/(?:creator|studio)(?:\/|$)/i },
  { type: 'following', test: /^\/(?:following|follow)(?:\/|$)/i },
  { type: 'collection', test: /^\/(?:collection|favorite|my|mine)(?:\/|$)/i },
  { type: 'feed', test: /^\/(?:discover|recommend|hot|jingxuan)?(?:$|[/?#])/ },
];

export const PAGE_LABELS: Record<PageScope, { zh: string; en: string }> = {
  '*': { zh: '全站所有页面', en: 'All pages' },
  feed: { zh: '首页推荐', en: 'Home feed' },
  video: { zh: '视频详情页', en: 'Video detail' },
  note: { zh: '图文详情页', en: 'Note detail' },
  live: { zh: '直播间', en: 'Live room' },
  liveList: { zh: '直播广场', en: 'Live list' },
  user: { zh: '个人主页', en: 'Profile' },
  search: { zh: '搜索结果页', en: 'Search' },
  message: { zh: '消息页', en: 'Messages' },
  collection: { zh: '收藏 / 我的', en: 'Collection' },
  music: { zh: '音乐页', en: 'Music' },
  topic: { zh: '话题 / 挑战页', en: 'Topic' },
  mall: { zh: '商城 / 商品页', en: 'Mall' },
  creator: { zh: '创作者中心', en: 'Creator' },
  following: { zh: '关注页', en: 'Following' },
  other: { zh: '其他页面', en: 'Other' },
};

const PAGE_TYPES: PageType[] = [
  'feed',
  'video',
  'note',
  'live',
  'liveList',
  'user',
  'search',
  'message',
  'collection',
  'music',
  'topic',
  'mall',
  'creator',
  'following',
  'other',
];

export const PAGE_SCOPES: PageScope[] = ['*', ...PAGE_TYPES];

export function isPageType(value: string): value is PageType {
  return (PAGE_TYPES as string[]).includes(value);
}

/** 根据 pathname 识别页面类型 */
export function detectPage(pathname: string): PageType {
  const path = pathname || '/';
  for (const route of PAGE_ROUTES) {
    if (route.test.test(path)) {
      return route.type;
    }
  }
  return 'other';
}

/** 按域名 + 路径识别页面；独立直播域名下根据是否为房间号路径区分直播广场与直播间 */
export function resolvePage(hostname: string, pathname: string): PageType {
  const path = pathname || '/';
  if (/^live\.douyin\.com$/i.test(hostname)) {
    return /^\/\d+/.test(path) ? 'live' : 'liveList';
  }
  return detectPage(path);
}

/** 当前页面类型（优先识别独立直播域名，再按 location.pathname 判断） */
export function getCurrentPage(): PageType {
  try {
    return resolvePage(window.location.hostname, window.location.pathname);
  } catch {
    return 'other';
  }
}

/** 规则页面范围是否覆盖当前页面 */
export function matchPage(pages: PageScope[] | undefined, page: PageType): boolean {
  if (!pages || pages.length === 0) return true;
  return pages.some(scope => scope === '*' || scope === page);
}

/** 页面显示名（中/英） */
export function pageLabel(page: PageScope, locale: string = 'zh-CN'): string {
  const label = PAGE_LABELS[page] ?? PAGE_LABELS.other;
  return locale.startsWith('en') ? label.en : label.zh;
}

/** 同步 html 上的页面 class，方便自定义 CSS 按页面生效 */
export function syncPageClass(page: PageType): void {
  try {
    const root = document.documentElement;
    const toRemove: string[] = [];
    root.classList.forEach(cls => {
      if (cls.startsWith('dy-page-')) toRemove.push(cls);
    });
    toRemove.forEach(cls => root.classList.remove(cls));
    root.classList.add(`dy-page-${page}`);
  } catch (error) {
    logger.debug('[可见性] 同步页面 class 失败:', error);
  }
}

// ---- SPA 路由监听：一次性 patch history，多订阅者共享 ----

const routeListeners = new Set<() => void>();
let routePatched = false;
let lastHref = '';

function emitRouteChange(): void {
  let href = '';
  try {
    href = window.location.href;
  } catch {
    href = '';
  }
  if (href === lastHref) return;
  lastHref = href;
  routeListeners.forEach(listener => {
    try {
      listener();
    } catch (error) {
      logger.error('[可见性] 路由回调失败:', error);
    }
  });
}

function patchHistory(): void {
  if (routePatched || typeof window === 'undefined') return;
  routePatched = true;
  lastHref = window.location.href;

  const wrap = (original: History['pushState']): History['pushState'] => {
    return function patched(this: History, ...args: Parameters<History['pushState']>) {
      const result = original.apply(this, args);
      emitRouteChange();
      return result;
    };
  };

  window.history.pushState = wrap(window.history.pushState);
  window.history.replaceState = wrap(window.history.replaceState);
  window.addEventListener('popstate', emitRouteChange);
  window.addEventListener('hashchange', emitRouteChange);
}

/** 监听 SPA 路由变化，返回取消订阅函数 */
export function watchRoute(onChange: () => void): () => void {
  patchHistory();
  routeListeners.add(onChange);
  return () => {
    routeListeners.delete(onChange);
  };
}

/** 供测试重置路由监听状态 */
export function __resetRouteWatcherForTest(): void {
  routeListeners.clear();
  routePatched = false;
  lastHref = '';
}
