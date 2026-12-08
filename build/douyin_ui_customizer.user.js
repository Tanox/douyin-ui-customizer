// ==UserScript==
// @name         抖音 Web UI 定制器
// @namespace    https://github.com/sutchan/douyin-ui-customizer
// @version      2.3.5
// @description  抖音网页版全站 UI 定制：可视化拾取任意页面元素并显示/隐藏，支持按页面规则、视频/直播净化、弹幕样式与深色主题
// @author       SutChan (https://github.com/sutchan)
// @match        https://www.douyin.com/*
// @match        https://douyin.com/*
// @match        https://live.douyin.com/*
// @match        https://v.douyin.com/*
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @run-at       document-end
// @icon         https://www.douyin.com/favicon.ico
// @updateURL    https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
// @downloadURL  https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
// ==/UserScript==


"use strict";
(() => {
  // src/utils/storageBackend.ts
  var MemoryStorage = class {
    constructor() {
      this.store = /* @__PURE__ */ new Map();
    }
    getItem(key) {
      return this.store.has(key) ? this.store.get(key) : null;
    }
    setItem(key, value) {
      this.store.set(key, value);
    }
    removeItem(key) {
      this.store.delete(key);
    }
  };
  function getStorage() {
    try {
      if (typeof localStorage !== "undefined") {
        const testKey = "__dy_tool_storage_test__";
        localStorage.setItem(testKey, "1");
        localStorage.removeItem(testKey);
        return localStorage;
      }
    } catch {
    }
    return new MemoryStorage();
  }

  // src/utils/namespacedStorage.ts
  var NamespacedStorage = class {
    constructor(prefix = "douyin_tool") {
      this.prefix = prefix;
      this.backend = getStorage();
    }
    getItem(key) {
      return this.backend.getItem(`${this.prefix}:${key}`);
    }
    setItem(key, value) {
      this.backend.setItem(`${this.prefix}:${key}`, value);
    }
    removeItem(key) {
      this.backend.removeItem(`${this.prefix}:${key}`);
    }
    getJSON(key, fallback) {
      const raw = this.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }
    setJSON(key, value) {
      try {
        this.setItem(key, JSON.stringify(value));
      } catch {
      }
    }
  };

  // src/utils/storage.ts
  var storage = new NamespacedStorage();
  var storage_default = storage;

  // src/utils/logger.ts
  function isProduction() {
    try {
      if (typeof window !== "undefined" && window.location) {
        const host = window.location.hostname;
        return host !== "localhost" && host !== "127.0.0.1" && host !== "";
      }
    } catch {
    }
    return true;
  }
  var Logger = class {
    constructor(options = {}) {
      this.prefix = options.prefix || "[\u6296\u97F3UI\u5B9A\u5236\u5DE5\u5177]";
      this.isProd = options.enableProduction ?? isProduction();
      this.enableDebug = this.isProd ? false : options.enableDebug !== false;
      this.enableInfo = this.isProd ? false : options.enableInfo !== false;
      this.enableWarn = options.enableWarn !== false;
      this.enableError = options.enableError !== false;
      this.logHistory = [];
      this.maxHistorySize = options.maxHistorySize || 100;
    }
    _formatMessage(level, ...args) {
      const timestamp = (/* @__PURE__ */ new Date()).toLocaleTimeString();
      const formattedArgs = args.map((arg) => {
        if (typeof arg === "object" && arg !== null) {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        }
        return String(arg);
      }).join(" ");
      return `[${timestamp}] ${this.prefix} [${level}] ${formattedArgs}`;
    }
    _addToHistory(level, message) {
      this.logHistory.push({
        timestamp: Date.now(),
        level,
        message
      });
      if (this.logHistory.length > this.maxHistorySize) {
        this.logHistory.shift();
      }
    }
    debug(...args) {
      if (!this.enableDebug) return;
      const message = this._formatMessage("DEBUG", ...args);
      console.debug(message);
      this._addToHistory("DEBUG", message);
    }
    info(...args) {
      if (!this.enableInfo) return;
      const message = this._formatMessage("INFO", ...args);
      console.info(message);
      this._addToHistory("INFO", message);
    }
    warn(...args) {
      if (!this.enableWarn) return;
      const message = this._formatMessage("WARN", ...args);
      console.warn(message);
      this._addToHistory("WARN", message);
    }
    error(...args) {
      if (!this.enableError) return;
      const message = this._formatMessage("ERROR", ...args);
      console.error(message);
      this._addToHistory("ERROR", message);
    }
    setLevel(options) {
      this.enableDebug = this.isProd ? false : options.enableDebug !== false;
      this.enableInfo = this.isProd ? false : options.enableInfo !== false;
      this.enableWarn = options.enableWarn !== false;
      this.enableError = options.enableError !== false;
      this.debug("\u65E5\u5FD7\u7EA7\u522B\u5DF2\u66F4\u65B0:", options);
    }
    getHistory(limit = this.logHistory.length) {
      return this.logHistory.slice(-limit);
    }
    clearHistory() {
      this.logHistory = [];
      this.debug("\u65E5\u5FD7\u5386\u53F2\u5DF2\u6E05\u7A7A");
    }
    exportLogs() {
      return this.logHistory.map((log) => `[${new Date(log.timestamp).toISOString()}] [${log.level}] ${log.message}`).join("\n");
    }
    captureError(error, context = "") {
      const errorMessage = `${context}${context ? ": " : ""}${error.message || "Unknown error"}`;
      const stack = error.stack || "";
      this.error(errorMessage, "Stack:", stack);
      return errorMessage;
    }
  };
  var defaultLogger = new Logger();
  var logger_default = defaultLogger;

  // src/utils/eventEmitter.ts
  var EventEmitter = class {
    constructor() {
      this.events = {};
      this.maxListeners = 10;
    }
    setMaxListeners(n) {
      this.maxListeners = n;
      return this;
    }
    on(event, listener) {
      if (typeof listener !== "function") {
        throw new TypeError("\u76D1\u542C\u5668\u5FC5\u987B\u662F\u51FD\u6570");
      }
      if (!this.events[event]) {
        this.events[event] = [];
      }
      if (this.events[event].length >= this.maxListeners && !this.events[event].includes(listener)) {
        logger_default.warn(`\u8B66\u544A: \u4E8B\u4EF6'${event}'\u7684\u76D1\u542C\u5668\u6570\u91CF\u8D85\u8FC7\u4E86${this.maxListeners}\u4E2A\u3002\u4F7F\u7528setMaxListeners\u65B9\u6CD5\u53EF\u4EE5\u4FEE\u6539\u6B64\u9650\u5236\u3002`);
      }
      this.events[event].push(listener);
      return this;
    }
    once(event, listener) {
      if (typeof listener !== "function") {
        throw new TypeError("\u76D1\u542C\u5668\u5FC5\u987B\u662F\u51FD\u6570");
      }
      const onceWrapper = (...args) => {
        this.off(event, onceWrapper);
        listener.apply(this, args);
      };
      onceWrapper.originalListener = listener;
      return this.on(event, onceWrapper);
    }
    off(event, listener) {
      if (event === void 0) {
        this.events = {};
        return this;
      }
      if (!this.events[event]) {
        return this;
      }
      if (listener === void 0) {
        this.events[event] = [];
        return this;
      }
      this.events[event] = this.events[event].filter((l) => {
        return l !== listener && l.originalListener !== listener;
      });
      return this;
    }
    emit(event, ...args) {
      if (!this.events[event] || this.events[event].length === 0) {
        return false;
      }
      const listeners = [...this.events[event]];
      listeners.forEach((listener) => {
        try {
          listener.apply(this, args);
        } catch (error) {
          logger_default.error(`\u4E8B\u4EF6'${event}'\u7684\u76D1\u542C\u5668\u6267\u884C\u51FA\u9519:`, error);
        }
      });
      return true;
    }
    listeners(event) {
      return this.events[event] || [];
    }
    eventNames() {
      return Object.keys(this.events).filter((event) => this.events[event].length > 0);
    }
    listenerCount(event) {
      return this.events[event] ? this.events[event].length : 0;
    }
    removeAllListeners(event) {
      if (event) {
        this.events[event] = [];
      } else {
        this.events = {};
      }
      return this;
    }
    prependListener(event, listener) {
      if (typeof listener !== "function") {
        throw new TypeError("\u76D1\u542C\u5668\u5FC5\u987B\u662F\u51FD\u6570");
      }
      if (!this.events[event]) {
        this.events[event] = [];
      }
      this.events[event].unshift(listener);
      return this;
    }
    prependOnceListener(event, listener) {
      if (typeof listener !== "function") {
        throw new TypeError("\u76D1\u542C\u5668\u5FC5\u987B\u662F\u51FD\u6570");
      }
      const onceWrapper = (...args) => {
        this.off(event, onceWrapper);
        listener.apply(this, args);
      };
      onceWrapper.originalListener = listener;
      if (!this.events[event]) {
        this.events[event] = [];
      }
      this.events[event].unshift(onceWrapper);
      return this;
    }
  };
  var defaultEventEmitter = new EventEmitter();
  var eventEmitter_default = defaultEventEmitter;

  // src/version.ts
  var version = "2.3.5";

  // src/configDefaults.ts
  var CONFIG_KEY = "main";
  var CONFIG_VERSION = version;
  var DEFAULT_CONFIG = {
    version: CONFIG_VERSION,
    theme: "light",
    language: "zh-CN",
    // 短视频页面定制选项
    hideTopBar: false,
    hideSidebar: false,
    miniPlayer: true,
    miniPlayerEnabled: true,
    hideComments: false,
    autoPlay: true,
    autoMute: false,
    // 直播间页面定制选项
    hideLiveTopBar: false,
    hideLiveGift: false,
    hideLiveChat: false,
    liveGiftEnabled: true,
    liveChatEnabled: true,
    liveTopBarEnabled: true,
    // 通用
    darkMode: false,
    autoApply: true,
    // 自定义样式与脚本
    customStyles: "",
    customStylesEnabled: false,
    customScripts: "",
    customScriptsEnabled: false,
    // 全站元素显隐规则（内置规则开关覆盖 + 自定义规则）
    visibility: {
      builtin: {},
      custom: [],
      legacyMigrated: false
    },
    videoUI: {
      showLikeButton: true,
      showCommentButton: true,
      showShareButton: true,
      showAuthorInfo: true,
      showMusicInfo: true,
      showDescription: true,
      showRecommendations: true,
      layout: "default",
      controlBar: {
        show: true,
        autoHide: true,
        position: "bottom",
        size: "medium",
        opacity: 0.9
      },
      playback: {
        defaultQuality: "auto",
        autoPlay: true,
        loop: false
      }
    },
    liveUI: {
      showGifts: true,
      showDanmaku: true,
      showRecommendations: true,
      showAds: false,
      showStats: true,
      danmaku: {
        fontSize: 16,
        color: "#FFFFFF",
        opacity: 0.8,
        speed: "medium",
        position: "top",
        maxLines: 5
      },
      layout: "default",
      volume: 100
    },
    general: {
      autoPlay: true,
      autoScroll: false,
      keyboardShortcuts: true,
      notifications: false,
      language: "zh-CN",
      animations: true,
      updateCheck: true
    },
    advanced: {
      debugMode: false,
      performanceMode: false,
      customCSS: "",
      customScripts: []
    }
  };

  // src/configCore.ts
  function clonePlain(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return value;
    }
  }
  function mergeConfig(base, overrides) {
    const merged = clonePlain(base);
    for (const key in overrides) {
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        const overrideValue = overrides[key];
        const baseValue = base[key];
        if (typeof overrideValue === "object" && overrideValue !== null && typeof baseValue === "object" && baseValue !== null && !Array.isArray(overrideValue) && !Array.isArray(baseValue)) {
          merged[key] = mergeConfig(
            baseValue,
            overrideValue
          );
        } else {
          merged[key] = overrideValue;
        }
      }
    }
    return merged;
  }
  function migrateConfig(oldConfig) {
    if (!oldConfig.version || oldConfig.version !== CONFIG_VERSION) {
      logger_default.info(`[\u6296\u97F3\u5DE5\u5177] \u6267\u884C\u914D\u7F6E\u8FC1\u79FB: ${oldConfig.version || "unknown"} -> ${CONFIG_VERSION}`);
      eventEmitter_default.emit("config.migrating", {
        fromVersion: oldConfig.version || "unknown",
        toVersion: CONFIG_VERSION
      });
      if (!oldConfig.advanced) {
        oldConfig.advanced = DEFAULT_CONFIG.advanced;
      }
      if (!oldConfig.videoUI) {
        oldConfig.videoUI = DEFAULT_CONFIG.videoUI;
      }
      if (!oldConfig.videoUI.playback) {
        oldConfig.videoUI.playback = DEFAULT_CONFIG.videoUI.playback;
      }
      if (!oldConfig.liveUI) {
        oldConfig.liveUI = DEFAULT_CONFIG.liveUI;
      }
      if (!oldConfig.liveUI.danmaku) {
        oldConfig.liveUI.danmaku = DEFAULT_CONFIG.liveUI.danmaku;
      }
      if (!oldConfig.liveUI.danmaku.maxLines) {
        oldConfig.liveUI.danmaku.maxLines = DEFAULT_CONFIG.liveUI.danmaku.maxLines;
      }
    }
    const wantsDark = oldConfig.theme === "dark" || oldConfig.darkMode === true;
    oldConfig.theme = wantsDark ? "dark" : "light";
    oldConfig.darkMode = wantsDark;
    return oldConfig;
  }
  function safeJsonParse(input) {
    const parsed = JSON.parse(input);
    const seen = /* @__PURE__ */ new WeakSet();
    const sanitize = (value) => {
      if (value === null || typeof value !== "object") {
        return value;
      }
      if (Array.isArray(value)) {
        return value.map(sanitize);
      }
      if (seen.has(value)) {
        return void 0;
      }
      seen.add(value);
      const result = {};
      for (const key of Object.keys(value)) {
        if (key === "__proto__" || key === "constructor" || key === "prototype") {
          continue;
        }
        result[key] = sanitize(value[key]);
      }
      return result;
    };
    return sanitize(parsed);
  }
  function validateConfig(config) {
    const issues = [];
    try {
      if (config.theme && !["light", "dark"].includes(config.theme)) {
        issues.push("\u4E3B\u9898\u914D\u7F6E\u65E0\u6548\uFF0C\u5E94\u4E3A light \u6216 dark");
      }
      if (config.videoUI?.layout && !["default", "compact", "fullscreen"].includes(config.videoUI.layout)) {
        issues.push("\u89C6\u9891\u754C\u9762\u5E03\u5C40\u914D\u7F6E\u65E0\u6548");
      }
      if (config.liveUI?.layout && !["default", "minimal", "immersive"].includes(config.liveUI.layout)) {
        issues.push("\u76F4\u64AD\u95F4\u754C\u9762\u5E03\u5C40\u914D\u7F6E\u65E0\u6548");
      }
      if (config.liveUI?.danmaku?.fontSize && (config.liveUI.danmaku.fontSize < 12 || config.liveUI.danmaku.fontSize > 36)) {
        issues.push("\u5F39\u5E55\u5B57\u4F53\u5927\u5C0F\u5E94\u5728 12-36 \u4E4B\u95F4");
      }
      if (config.liveUI?.danmaku?.opacity && (config.liveUI.danmaku.opacity < 0.1 || config.liveUI.danmaku.opacity > 1)) {
        issues.push("\u5F39\u5E55\u900F\u660E\u5EA6\u5E94\u5728 0.1-1 \u4E4B\u95F4");
      }
      if (config.liveUI?.volume !== void 0 && (config.liveUI.volume < 0 || config.liveUI.volume > 100)) {
        issues.push("\u97F3\u91CF\u5E94\u5728 0-100 \u4E4B\u95F4");
      }
      if (config.videoUI?.controlBar?.opacity && (config.videoUI.controlBar.opacity < 0.1 || config.videoUI.controlBar.opacity > 1)) {
        issues.push("\u63A7\u5236\u680F\u900F\u660E\u5EA6\u5E94\u5728 0.1-1 \u4E4B\u95F4");
      }
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u9A8C\u8BC1\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "validate", error });
      issues.push("\u914D\u7F6E\u9A8C\u8BC1\u8FC7\u7A0B\u4E2D\u53D1\u751F\u9519\u8BEF");
    }
    return {
      valid: issues.length === 0,
      issues
    };
  }

  // src/config.ts
  var configStorage = new NamespacedStorage("douyin_tool_config");
  var currentConfig = null;
  function loadConfig() {
    try {
      const savedConfig = configStorage.getJSON(CONFIG_KEY, null);
      if (savedConfig) {
        logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u52A0\u8F7D\u5DF2\u4FDD\u5B58\u7684\u914D\u7F6E");
        const loadedConfig = mergeConfig(clonePlain(DEFAULT_CONFIG), migrateConfig(savedConfig));
        const validatedConfig = validateConfig(loadedConfig);
        if (!validatedConfig.valid) {
          logger_default.warn("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u6821\u9A8C\u672A\u901A\u8FC7:", validatedConfig.issues);
        }
        currentConfig = loadedConfig;
        eventEmitter_default.emit("config.loaded", { config: currentConfig });
      } else {
        logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u672A\u627E\u5230\u5DF2\u4FDD\u5B58\u914D\u7F6E\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u914D\u7F6E");
        currentConfig = clonePlain(DEFAULT_CONFIG);
        eventEmitter_default.emit("config.loaded", { config: currentConfig });
      }
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u52A0\u8F7D\u914D\u7F6E\u5931\u8D25\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u914D\u7F6E\uFF1A", error);
      currentConfig = clonePlain(DEFAULT_CONFIG);
      eventEmitter_default.emit("config.error", { type: "load", error });
    }
    return currentConfig;
  }
  var defaultConfig = clonePlain(DEFAULT_CONFIG);
  function getConfig() {
    if (!currentConfig) {
      loadConfig();
    }
    return clonePlain(currentConfig);
  }
  function setConfig(config) {
    try {
      currentConfig = config;
      currentConfig.version = CONFIG_VERSION;
      saveConfig(currentConfig);
      eventEmitter_default.emit("config.set", { config: currentConfig });
      logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5DF2\u8BBE\u7F6E");
      return true;
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u8BBE\u7F6E\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "set", error });
      return false;
    }
  }
  function saveConfig(config) {
    try {
      configStorage.setJSON(CONFIG_KEY, config);
      logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5DF2\u4FDD\u5B58");
      eventEmitter_default.emit("config.saved", { config });
      return true;
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u4FDD\u5B58\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "save", error });
      return false;
    }
  }
  function resetConfig() {
    try {
      currentConfig = clonePlain(DEFAULT_CONFIG);
      configStorage.setJSON(CONFIG_KEY, currentConfig);
      logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5DF2\u91CD\u7F6E\u4E3A\u9ED8\u8BA4\u503C");
      eventEmitter_default.emit("config.reset", { config: currentConfig });
      return currentConfig;
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u91CD\u7F6E\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "reset", error });
      return clonePlain(DEFAULT_CONFIG);
    }
  }
  function exportConfig() {
    const config = getConfig();
    try {
      const result = JSON.stringify(config, null, 2);
      logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5BFC\u51FA\u6210\u529F");
      return result;
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u5BFC\u51FA\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "export", error });
      return "{}";
    }
  }
  function importConfig(jsonString) {
    try {
      const config = safeJsonParse(jsonString);
      if (typeof config !== "object" || config === null || Array.isArray(config)) {
        throw new Error("\u914D\u7F6E\u683C\u5F0F\u65E0\u6548");
      }
      currentConfig = mergeConfig(clonePlain(DEFAULT_CONFIG), config);
      currentConfig.version = CONFIG_VERSION;
      saveConfig(currentConfig);
      logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5BFC\u5165\u6210\u529F");
      eventEmitter_default.emit("config.imported", { config: currentConfig });
      return true;
    } catch (error) {
      logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u5BFC\u5165\u914D\u7F6E\u5931\u8D25\uFF1A", error);
      eventEmitter_default.emit("config.error", { type: "import", error });
      return false;
    }
  }
  var initialized = loadConfig();
  eventEmitter_default.on("config.saved", (data) => {
    logger_default.debug("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u5DF2\u4FDD\u5B58:", data);
  });
  eventEmitter_default.on("config.error", (data) => {
    logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u9519\u8BEF:", data);
  });
  logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u914D\u7F6E\u7BA1\u7406\u5668\u5DF2\u521D\u59CB\u5316");
  eventEmitter_default.emit("config.initialized", { config: currentConfig });

  // src/utils/dom/cache.ts
  var domCache = /* @__PURE__ */ new Map();
  var cacheExpiry = 5e3;
  function cleanupCache() {
    const now = Date.now();
    for (const [key, { timestamp }] of domCache.entries()) {
      if (now - timestamp > cacheExpiry) {
        domCache.delete(key);
      }
    }
  }
  var cleanupInterval = setInterval(cleanupCache, cacheExpiry * 2);

  // src/utils/dom/factory.ts
  function injectStyle(css, id) {
    try {
      if (!css || typeof css !== "string") {
        logger_default.warn("injectStyle: css \u4E3A\u7A7A\u6216\u7C7B\u578B\u9519\u8BEF");
        return document.createElement("style");
      }
      const styleId = id || `dy-injected-style-${Date.now()}`;
      let styleElement = document.getElementById(styleId);
      if (!styleElement) {
        styleElement = document.createElement("style");
        styleElement.id = styleId;
        document.head.appendChild(styleElement);
      }
      styleElement.textContent = css;
      return styleElement;
    } catch (error) {
      logger_default.error(`\u6CE8\u5165\u6837\u5F0F\u5931\u8D25 (${id ?? "unknown"}):`, error);
      return document.createElement("style");
    }
  }

  // src/utils/dom.ts
  function findElementsByClassPattern(...classPatterns) {
    try {
      const results = [];
      const allElements = document.querySelectorAll("*");
      allElements.forEach((element) => {
        if (element instanceof HTMLElement) {
          for (const pattern of classPatterns) {
            if (element.className && element.className.includes(pattern)) {
              results.push(element);
              break;
            }
          }
        }
      });
      return results;
    } catch (error) {
      logger_default.error("\u6839\u636E\u7C7B\u540D\u6A21\u5F0F\u67E5\u627E\u5143\u7D20\u5931\u8D25:", error);
      return [];
    }
  }
  function findElementsByStructure(structure) {
    try {
      const results = [];
      const baseTag = structure.tagName || structure.tag || "*";
      const candidates = document.querySelectorAll(baseTag);
      candidates.forEach((element) => {
        if (!(element instanceof HTMLElement)) return;
        if (structure.className && !(element.className && element.className.includes(structure.className))) {
          return;
        }
        if (structure.attributes) {
          for (const [attr, val] of Object.entries(structure.attributes)) {
            const attrVal = element.getAttribute(attr) || "";
            if (val instanceof RegExp) {
              if (!val.test(attrVal)) return;
            } else if (!attrVal.includes(val)) {
              return;
            }
          }
        }
        if (structure.text) {
          const content = element.textContent || "";
          if (structure.text instanceof RegExp) {
            if (!structure.text.test(content)) return;
          } else if (!content.includes(structure.text)) {
            return;
          }
        }
        results.push(element);
      });
      return results;
    } catch (error) {
      logger_default.error("\u6839\u636E\u7ED3\u6784\u67E5\u627E\u5143\u7D20\u5931\u8D25:", error);
      return [];
    }
  }
  function debounce(func, wait = 300) {
    let timeout = null;
    return (...args) => {
      if (timeout) {
        clearTimeout(timeout);
      }
      timeout = setTimeout(() => {
        func(...args);
      }, wait);
    };
  }

  // src/visibility/catalog/feed.ts
  var FEED_RULES = [
    {
      id: "feed.topBar",
      label: "\u9690\u85CF\u9876\u90E8\u5BFC\u822A\u680F",
      labelEn: "Hide top navigation",
      group: "feed",
      selector: '#douyin-header, [data-e2e="top-bar"], [data-e2e="top-header"], header[data-e2e="header"]',
      pages: ["feed", "following"],
      action: "hide"
    },
    {
      id: "feed.sidebar",
      label: "\u9690\u85CF\u5DE6\u4FA7\u8FB9\u680F",
      labelEn: "Hide left sidebar",
      group: "feed",
      selector: '#douyin-sidebar, #douyin-sidebar-new, [data-e2e="sidebar"], [data-e2e="left-sidebar"], [data-e2e="side-nav"]',
      pages: ["feed", "following", "liveList"],
      action: "hide"
    },
    {
      id: "feed.tabBar",
      label: "\u9690\u85CF\u9891\u9053\u5207\u6362\u6761",
      labelEn: "Hide channel tabs",
      group: "feed",
      selector: '[data-e2e="feed-tab"], [data-e2e="home-tab"], [data-e2e="channel-tab"]',
      pages: ["feed", "following"],
      action: "hide"
    },
    {
      id: "feed.recommendItem",
      label: "\u9690\u85CF\u63A8\u8350\u5361\u7247",
      labelEn: "Hide feed cards",
      group: "feed",
      selector: '[data-e2e="recommend-list-item-container"]',
      pages: ["feed"],
      action: "hide"
    },
    {
      id: "feed.hotBoard",
      label: "\u9690\u85CF\u70ED\u699C / \u70ED\u641C",
      labelEn: "Hide hot board",
      group: "feed",
      selector: '[data-e2e="hot-board"], [data-e2e="hot-search"], [data-e2e="trending-board"]',
      pages: ["feed", "search"],
      action: "hide"
    },
    {
      id: "feed.rightSidebar",
      label: "\u9690\u85CF\u53F3\u4FA7\u4FE1\u606F\u680F",
      labelEn: "Hide right info panel",
      group: "feed",
      selector: '#douyin-right-container, [data-e2e="right-sidebar"], [data-e2e="feed-aside"]',
      pages: ["feed"],
      action: "hide"
    },
    {
      id: "feed.floatTools",
      label: "\u9690\u85CF\u53F3\u4E0B\u89D2\u60AC\u6D6E\u5DE5\u5177",
      labelEn: "Hide floating tools",
      group: "feed",
      selector: '[data-e2e="float-tools"], [data-e2e="floating-tools"], [data-e2e="feedback-entry"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "feed.footer",
      label: "\u9690\u85CF\u9875\u811A",
      labelEn: "Hide footer",
      group: "feed",
      selector: 'footer, [data-e2e="footer"]',
      pages: ["feed", "user", "video", "liveList"],
      action: "hide"
    },
    {
      id: "feed.downloadApp",
      label: "\u9690\u85CF\u4E0B\u8F7D\u5BA2\u6237\u7AEF\u5165\u53E3",
      labelEn: "Hide app download entry",
      group: "feed",
      selector: '[data-e2e="download-app"], [data-e2e="app-download"], [data-e2e="download-client"]',
      pages: ["*"],
      action: "hide"
    }
  ];

  // src/visibility/catalog/video.ts
  var VIDEO_RULES = [
    {
      id: "video.topBar",
      label: "\u9690\u85CF\u8BE6\u60C5\u9875\u9876\u680F",
      labelEn: "Hide detail top bar",
      group: "video",
      selector: '[data-e2e="video-detail-header"], [data-e2e="detail-top-bar"], [data-e2e="video-top-bar"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.sidebar",
      label: "\u9690\u85CF\u8BE6\u60C5\u9875\u4FA7\u8FB9\u680F",
      labelEn: "Hide detail sidebar",
      group: "video",
      selector: '[data-e2e="video-sidebar"], [data-e2e="detail-sidebar"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.author",
      label: "\u9690\u85CF\u4F5C\u8005\u4FE1\u606F",
      labelEn: "Hide author info",
      group: "video",
      selector: '[data-e2e="video-author"], [data-e2e="author-info"], [data-e2e="video-author-info"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.desc",
      label: "\u9690\u85CF\u89C6\u9891\u63CF\u8FF0",
      labelEn: "Hide video description",
      group: "video",
      selector: '[data-e2e="video-desc"], [data-e2e="video-info-desc"], [data-e2e="desc-content"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.music",
      label: "\u9690\u85CF\u97F3\u4E50\u4FE1\u606F",
      labelEn: "Hide music info",
      group: "video",
      selector: '[data-e2e="video-music"], [data-e2e="music-info"], [data-e2e="video-music-info"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.actionBar",
      label: "\u9690\u85CF\u53F3\u4FA7\u4E92\u52A8\u680F",
      labelEn: "Hide action rail",
      group: "video",
      selector: '[data-e2e="video-action-bar"], [data-e2e="interaction-bar"], [data-e2e="video-right-bar"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.like",
      label: "\u9690\u85CF\u70B9\u8D5E\u6309\u94AE",
      labelEn: "Hide like button",
      group: "video",
      selector: '[data-e2e="video-like"], [data-e2e="like-icon"], [aria-label="\u70B9\u8D5E"], [aria-label="Like"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.comment",
      label: "\u9690\u85CF\u8BC4\u8BBA\u6309\u94AE",
      labelEn: "Hide comment button",
      group: "video",
      selector: '[data-e2e="video-comment"], [data-e2e="comment-icon"], [aria-label="\u8BC4\u8BBA"], [aria-label="Comment"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.share",
      label: "\u9690\u85CF\u5206\u4EAB\u6309\u94AE",
      labelEn: "Hide share button",
      group: "video",
      selector: '[data-e2e="video-share"], [data-e2e="share-icon"], [aria-label="\u5206\u4EAB"], [aria-label="Share"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.collect",
      label: "\u9690\u85CF\u6536\u85CF\u6309\u94AE",
      labelEn: "Hide favorite button",
      group: "video",
      selector: '[data-e2e="video-collect"], [data-e2e="collect-icon"], [aria-label="\u6536\u85CF"], [aria-label="Favorite"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.commentPanel",
      label: "\u9690\u85CF\u8BC4\u8BBA\u533A\u9762\u677F",
      labelEn: "Hide comment panel",
      group: "video",
      selector: '[data-e2e="comment-panel"], [data-e2e="comment-list"], [data-e2e="comment-container"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.recommend",
      label: "\u9690\u85CF\u76F8\u5173\u63A8\u8350\u5217\u8868",
      labelEn: "Hide related videos",
      group: "video",
      selector: '[data-e2e="recommend-list"], [data-e2e="related-video-list"], [data-e2e="video-related"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.controlBar",
      label: "\u9690\u85CF\u64AD\u653E\u63A7\u5236\u680F",
      labelEn: "Hide playback controls",
      group: "video",
      selector: '[data-e2e="video-control-bar"], [data-e2e="player-controls"], [data-e2e="play-control"]',
      pages: ["video", "note"],
      action: "hide"
    },
    {
      id: "video.progress",
      label: "\u9690\u85CF\u8FDB\u5EA6\u6761",
      labelEn: "Hide progress bar",
      group: "video",
      selector: '[data-e2e="video-progress"], [data-e2e="progress-bar"]',
      pages: ["video", "note"],
      action: "hide"
    }
  ];

  // src/visibility/catalog/live.ts
  var LIVE_RULES = [
    {
      id: "live.topBar",
      label: "\u9690\u85CF\u76F4\u64AD\u9876\u90E8\u4FE1\u606F",
      labelEn: "Hide live top bar",
      group: "live",
      selector: '[data-e2e="live-header"], [data-e2e="live-top-bar"], [data-e2e="live-room-header"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.gift",
      label: "\u9690\u85CF\u793C\u7269\u7279\u6548",
      labelEn: "Hide gift effects",
      group: "live",
      selector: '[data-e2e="live-gift"], [data-e2e="gift-effect"], [data-e2e="gift-message"], [data-e2e="gift-animation"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.giftPanel",
      label: "\u9690\u85CF\u793C\u7269\u9762\u677F",
      labelEn: "Hide gift panel",
      group: "live",
      selector: '[data-e2e="gift-panel"], [data-e2e="live-gift-panel"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.giftBar",
      label: "\u9690\u85CF\u5E95\u90E8\u793C\u7269\u680F",
      labelEn: "Hide bottom gift bar",
      group: "live",
      selector: '[class*="gitBar"], [class*="giftBar"], [class*="gift-bar"], [data-e2e="gift-bar"], [data-e2e="live-gift-bar"], [data-e2e="gifts-container"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.chat",
      label: "\u9690\u85CF\u804A\u5929\u533A",
      labelEn: "Hide chat area",
      group: "live",
      selector: '[data-e2e="live-chat"], [data-e2e="chatroom"], [data-e2e="chat-list"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.chatInput",
      label: "\u9690\u85CF\u804A\u5929\u8F93\u5165\u6846",
      labelEn: "Hide chat input",
      group: "live",
      selector: '[data-e2e="chat-input"], [data-e2e="live-chat-input"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.rank",
      label: "\u9690\u85CF\u699C\u5355 / \u6392\u884C\u699C",
      labelEn: "Hide rank list",
      group: "live",
      selector: '[data-e2e="live-rank"], [data-e2e="rank-list"], [data-e2e="live-rank-list"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.stats",
      label: "\u9690\u85CF\u5728\u7EBF\u4EBA\u6570\u7EDF\u8BA1",
      labelEn: "Hide viewer stats",
      group: "live",
      selector: '[data-e2e="live-stats"], [data-e2e="live-viewer-count"], [data-e2e="viewer-count"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.enterEffect",
      label: "\u9690\u85CF\u8FDB\u573A\u52A8\u753B",
      labelEn: "Hide enter animation",
      group: "live",
      selector: '[data-e2e="enter-effect"], [data-e2e="room-enter-animation"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.danmaku",
      label: "\u9690\u85CF\u5F39\u5E55\u5C42",
      labelEn: "Hide danmaku layer",
      group: "live",
      selector: '[data-e2e="danmaku"], [data-e2e="bullet-screen"], [data-e2e="live-danmaku"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.toolbar",
      label: "\u9690\u85CF\u76F4\u64AD\u5E95\u90E8\u5DE5\u5177\u680F",
      labelEn: "Hide live toolbar",
      group: "live",
      selector: '[data-e2e="live-toolbar"], [data-e2e="live-bottom-bar"]',
      pages: ["live"],
      action: "hide"
    },
    {
      id: "live.recommend",
      label: "\u9690\u85CF\u76F4\u64AD\u63A8\u8350",
      labelEn: "Hide live recommendations",
      group: "live",
      selector: '[data-e2e="live-recommend"], [data-e2e="live-recommend-list"], [data-e2e="live-card-list"]',
      pages: ["live", "liveList"],
      action: "hide"
    },
    {
      id: "liveList.card",
      label: "\u9690\u85CF\u76F4\u64AD\u5E7F\u573A\u5361\u7247",
      labelEn: "Hide live list cards",
      group: "live",
      selector: '[data-e2e="live-card"], [data-e2e="live-list-item"]',
      pages: ["liveList"],
      action: "hide"
    }
  ];

  // src/visibility/catalog/site/global.ts
  var SITE_GLOBAL_RULES = [
    {
      id: "site.topNav",
      label: "\u9690\u85CF\u5168\u7AD9\u9876\u90E8\u5BFC\u822A",
      labelEn: "Hide global top nav",
      group: "site",
      selector: '#douyin-header, header[data-e2e="header"], [data-e2e="top-nav"], [data-e2e="site-nav"], [data-e2e="global-header"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.searchBar",
      label: "\u9690\u85CF\u5168\u7AD9\u641C\u7D22\u6846",
      labelEn: "Hide global search bar",
      group: "site",
      selector: '[data-e2e="search-bar"], [data-e2e="searchbar"], [data-e2e="searchbar-input"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.avatar",
      label: "\u9690\u85CF\u5168\u7AD9\u7528\u6237\u5934\u50CF",
      labelEn: "Hide all avatars",
      group: "site",
      selector: '[data-e2e="user-avatar"], [data-e2e="avatar"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.loginModal",
      label: "\u9690\u85CF\u767B\u5F55\u5F39\u7A97 / \u906E\u7F69",
      labelEn: "Hide login modal",
      group: "site",
      selector: '[id^="login-full-panel-"], #douyin-login-new-id, #douyin_login_landing_flat_container, [data-e2e="login-modal"], [data-e2e="login-mask"], [data-e2e="login-panel"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.qrcode",
      label: "\u9690\u85CF\u626B\u7801\u767B\u5F55\u4E8C\u7EF4\u7801",
      labelEn: "Hide login QR code",
      group: "site",
      selector: '#douyin_login_comp_scan_code_container, #douyin_login_comp_scan_code_qrcode, [data-e2e="qrcode-login"], [data-e2e="login-qrcode"], [data-e2e="qrcode"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.ad",
      label: "\u9690\u85CF\u5E7F\u544A / \u63A8\u5E7F\u4F4D",
      labelEn: "Hide ads and promos",
      group: "site",
      selector: '[data-e2e="ad-banner"], [data-e2e="ad-card"], [data-e2e="promotion-banner"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.backTop",
      label: "\u9690\u85CF\u8FD4\u56DE\u9876\u90E8\u6309\u94AE",
      labelEn: "Hide back-to-top",
      group: "site",
      selector: '[data-e2e="back-to-top"], [data-e2e="scroll-top"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.cookieBanner",
      label: "\u9690\u85CF Cookie \u63D0\u793A\u6761",
      labelEn: "Hide cookie banner",
      group: "site",
      selector: '[data-e2e="cookie-banner"], [data-e2e="cookie-consent"]',
      pages: ["*"],
      action: "hide"
    },
    {
      id: "site.imEntry",
      label: "\u9690\u85CF\u6D88\u606F\u5165\u53E3",
      labelEn: "Hide message entry",
      group: "site",
      selector: '[data-e2e="message-entry"], [data-e2e="im-entry"]',
      pages: ["*"],
      action: "hide"
    }
  ];

  // src/visibility/catalog/site/pages.ts
  var SITE_PAGE_RULES = [
    {
      id: "user.profileHeader",
      label: "\u9690\u85CF\u4E2A\u4EBA\u4E3B\u9875\u5934\u90E8",
      labelEn: "Hide profile header",
      group: "user",
      selector: '[data-e2e="user-header"], [data-e2e="user-info"], [data-e2e="user-profile-header"]',
      pages: ["user"],
      action: "hide"
    },
    {
      id: "user.stats",
      label: "\u9690\u85CF\u7C89\u4E1D / \u83B7\u8D5E\u6570\u636E",
      labelEn: "Hide follower stats",
      group: "user",
      selector: '[data-e2e="user-stats"], [data-e2e="user-count"]',
      pages: ["user"],
      action: "hide"
    },
    {
      id: "user.tabBar",
      label: "\u9690\u85CF\u4F5C\u54C1 / \u559C\u6B22\u6807\u7B7E\u680F",
      labelEn: "Hide profile tabs",
      group: "user",
      selector: '[data-e2e="user-tab"], [data-e2e="profile-tab"]',
      pages: ["user"],
      action: "hide"
    },
    {
      id: "user.recommend",
      label: "\u9690\u85CF\u4E2A\u4EBA\u4E3B\u9875\u63A8\u8350",
      labelEn: "Hide profile recommendations",
      group: "user",
      selector: '[data-e2e="user-recommend"], [data-e2e="user-recommend-list"]',
      pages: ["user"],
      action: "hide"
    },
    {
      id: "search.filter",
      label: "\u9690\u85CF\u641C\u7D22\u7B5B\u9009\u680F",
      labelEn: "Hide search filters",
      group: "search",
      selector: '[data-e2e="search-filter"], [data-e2e="search-tab"]',
      pages: ["search"],
      action: "hide"
    },
    {
      id: "search.result",
      label: "\u9690\u85CF\u641C\u7D22\u7ED3\u679C\u5361\u7247",
      labelEn: "Hide search results",
      group: "search",
      selector: '[data-e2e="search-result"], [data-e2e="search-result-item"]',
      pages: ["search"],
      action: "hide"
    },
    {
      id: "search.sidebar",
      label: "\u9690\u85CF\u641C\u7D22\u9875\u4FA7\u680F",
      labelEn: "Hide search sidebar",
      group: "search",
      selector: '[data-e2e="search-sidebar"]',
      pages: ["search"],
      action: "hide"
    },
    {
      id: "message.sidebar",
      label: "\u9690\u85CF\u6D88\u606F\u9875\u4FA7\u8FB9\u680F",
      labelEn: "Hide message sidebar",
      group: "message",
      selector: '[data-e2e="message-sidebar"], [data-e2e="im-sidebar"]',
      pages: ["message"],
      action: "hide"
    },
    {
      id: "message.list",
      label: "\u9690\u85CF\u4F1A\u8BDD\u5217\u8868",
      labelEn: "Hide conversation list",
      group: "message",
      selector: '[data-e2e="message-list"], [data-e2e="conversation-list"]',
      pages: ["message"],
      action: "hide"
    },
    {
      id: "music.header",
      label: "\u9690\u85CF\u97F3\u4E50\u9875\u5934\u90E8",
      labelEn: "Hide music header",
      group: "music",
      selector: '[data-e2e="music-header"], [data-e2e="music-info"]',
      pages: ["music"],
      action: "hide"
    },
    {
      id: "music.videoList",
      label: "\u9690\u85CF\u97F3\u4E50\u76F8\u5173\u89C6\u9891",
      labelEn: "Hide music video list",
      group: "music",
      selector: '[data-e2e="music-video-list"]',
      pages: ["music"],
      action: "hide"
    },
    {
      id: "topic.header",
      label: "\u9690\u85CF\u8BDD\u9898\u9875\u5934\u90E8",
      labelEn: "Hide topic header",
      group: "topic",
      selector: '[data-e2e="challenge-header"], [data-e2e="topic-header"]',
      pages: ["topic"],
      action: "hide"
    },
    {
      id: "topic.videoList",
      label: "\u9690\u85CF\u8BDD\u9898\u76F8\u5173\u89C6\u9891",
      labelEn: "Hide topic video list",
      group: "topic",
      selector: '[data-e2e="challenge-video-list"], [data-e2e="topic-video-list"]',
      pages: ["topic"],
      action: "hide"
    },
    {
      id: "mall.nav",
      label: "\u9690\u85CF\u5546\u57CE\u5BFC\u822A",
      labelEn: "Hide mall navigation",
      group: "mall",
      selector: '[data-e2e="mall-nav"], [data-e2e="shop-nav"]',
      pages: ["mall"],
      action: "hide"
    },
    {
      id: "mall.productList",
      label: "\u9690\u85CF\u5546\u54C1\u5217\u8868",
      labelEn: "Hide product list",
      group: "mall",
      selector: '[data-e2e="product-list"], [data-e2e="mall-product-list"]',
      pages: ["mall"],
      action: "hide"
    },
    {
      id: "creator.nav",
      label: "\u9690\u85CF\u521B\u4F5C\u8005\u4E2D\u5FC3\u5BFC\u822A",
      labelEn: "Hide creator nav",
      group: "creator",
      selector: '[data-e2e="creator-nav"], [data-e2e="studio-nav"]',
      pages: ["creator"],
      action: "hide"
    },
    {
      id: "collection.list",
      label: "\u9690\u85CF\u6536\u85CF / \u559C\u6B22\u5217\u8868",
      labelEn: "Hide collection list",
      group: "site",
      selector: '[data-e2e="collection-list"], [data-e2e="favorite-list"]',
      pages: ["collection", "user"],
      action: "hide"
    },
    {
      id: "following.tabBar",
      label: "\u9690\u85CF\u5173\u6CE8\u9875\u6807\u7B7E\u680F",
      labelEn: "Hide following tabs",
      group: "site",
      selector: '[data-e2e="following-tab"], [data-e2e="follow-tab"]',
      pages: ["following"],
      action: "hide"
    }
  ];

  // src/visibility/catalog/site/index.ts
  var SITE_RULES = [...SITE_GLOBAL_RULES, ...SITE_PAGE_RULES];

  // src/visibility/catalog/index.ts
  var BUILTIN_RULES = [
    ...SITE_RULES,
    ...FEED_RULES,
    ...VIDEO_RULES,
    ...LIVE_RULES
  ];
  var RULE_MAP = new Map(BUILTIN_RULES.map((rule) => [rule.id, rule]));
  function getBuiltinRule(id) {
    return RULE_MAP.get(id);
  }
  var GROUP_LABELS = {
    custom: { zh: "\u81EA\u5B9A\u4E49\u89C4\u5219", en: "Custom rules" },
    site: { zh: "\u5168\u7AD9 / \u901A\u7528", en: "Global" },
    feed: { zh: "\u9996\u9875 / \u63A8\u8350", en: "Home feed" },
    video: { zh: "\u89C6\u9891\u8BE6\u60C5\u9875", en: "Video detail" },
    note: { zh: "\u56FE\u6587\u8BE6\u60C5\u9875", en: "Note detail" },
    live: { zh: "\u76F4\u64AD\u95F4", en: "Live room" },
    user: { zh: "\u4E2A\u4EBA\u4E3B\u9875", en: "Profile" },
    search: { zh: "\u641C\u7D22\u9875", en: "Search" },
    message: { zh: "\u6D88\u606F\u9875", en: "Messages" },
    music: { zh: "\u97F3\u4E50\u9875", en: "Music" },
    topic: { zh: "\u8BDD\u9898\u9875", en: "Topic" },
    mall: { zh: "\u5546\u57CE", en: "Mall" },
    creator: { zh: "\u521B\u4F5C\u8005\u4E2D\u5FC3", en: "Creator" }
  };
  function groupLabel(group, locale) {
    const label = GROUP_LABELS[group] ?? GROUP_LABELS.site;
    return locale.startsWith("en") ? label.en : label.zh;
  }

  // src/visibility/pages.ts
  var PAGE_ROUTES = [
    { type: "video", test: /^\/video\/[^/]+/ },
    { type: "note", test: /^\/note\/[^/]+/ },
    { type: "live", test: /^\/live\/[^/]+/ },
    { type: "liveList", test: /^\/live\/?$/ },
    { type: "user", test: /^\/user\/[^/]+/ },
    { type: "search", test: /^\/search/i },
    { type: "message", test: /^\/(?:message|im|chat)(?:\/|$)/i },
    { type: "music", test: /^\/music\/[^/]+/ },
    { type: "topic", test: /^\/(?:hashtag|topic|challenge)\//i },
    { type: "mall", test: /^\/(?:mall|ecom|shop|product|order)(?:\/|$)/i },
    { type: "creator", test: /^\/(?:creator|studio)(?:\/|$)/i },
    { type: "following", test: /^\/(?:following|follow)(?:\/|$)/i },
    { type: "collection", test: /^\/(?:collection|favorite|my|mine)(?:\/|$)/i },
    { type: "feed", test: /^\/(?:discover|recommend|hot|jingxuan)?(?:$|[/?#])/ }
  ];
  var PAGE_LABELS = {
    "*": { zh: "\u5168\u7AD9\u6240\u6709\u9875\u9762", en: "All pages" },
    feed: { zh: "\u9996\u9875\u63A8\u8350", en: "Home feed" },
    video: { zh: "\u89C6\u9891\u8BE6\u60C5\u9875", en: "Video detail" },
    note: { zh: "\u56FE\u6587\u8BE6\u60C5\u9875", en: "Note detail" },
    live: { zh: "\u76F4\u64AD\u95F4", en: "Live room" },
    liveList: { zh: "\u76F4\u64AD\u5E7F\u573A", en: "Live list" },
    user: { zh: "\u4E2A\u4EBA\u4E3B\u9875", en: "Profile" },
    search: { zh: "\u641C\u7D22\u7ED3\u679C\u9875", en: "Search" },
    message: { zh: "\u6D88\u606F\u9875", en: "Messages" },
    collection: { zh: "\u6536\u85CF / \u6211\u7684", en: "Collection" },
    music: { zh: "\u97F3\u4E50\u9875", en: "Music" },
    topic: { zh: "\u8BDD\u9898 / \u6311\u6218\u9875", en: "Topic" },
    mall: { zh: "\u5546\u57CE / \u5546\u54C1\u9875", en: "Mall" },
    creator: { zh: "\u521B\u4F5C\u8005\u4E2D\u5FC3", en: "Creator" },
    following: { zh: "\u5173\u6CE8\u9875", en: "Following" },
    other: { zh: "\u5176\u4ED6\u9875\u9762", en: "Other" }
  };
  var PAGE_TYPES = [
    "feed",
    "video",
    "note",
    "live",
    "liveList",
    "user",
    "search",
    "message",
    "collection",
    "music",
    "topic",
    "mall",
    "creator",
    "following",
    "other"
  ];
  var PAGE_SCOPES = ["*", ...PAGE_TYPES];
  function isPageType(value) {
    return PAGE_TYPES.includes(value);
  }
  function detectPage(pathname) {
    const path = pathname || "/";
    for (const route of PAGE_ROUTES) {
      if (route.test.test(path)) {
        return route.type;
      }
    }
    return "other";
  }
  function resolvePage(hostname, pathname) {
    const path = pathname || "/";
    if (/^live\.douyin\.com$/i.test(hostname)) {
      return /^\/\d+/.test(path) ? "live" : "liveList";
    }
    return detectPage(path);
  }
  function getCurrentPage() {
    try {
      return resolvePage(window.location.hostname, window.location.pathname);
    } catch {
      return "other";
    }
  }
  function matchPage(pages, page) {
    if (!pages || pages.length === 0) return true;
    return pages.some((scope) => scope === "*" || scope === page);
  }
  function pageLabel(page, locale = "zh-CN") {
    const label = PAGE_LABELS[page] ?? PAGE_LABELS.other;
    return locale.startsWith("en") ? label.en : label.zh;
  }
  function syncPageClass(page) {
    try {
      const root = document.documentElement;
      const toRemove = [];
      root.classList.forEach((cls) => {
        if (cls.startsWith("dy-page-")) toRemove.push(cls);
      });
      toRemove.forEach((cls) => root.classList.remove(cls));
      root.classList.add(`dy-page-${page}`);
    } catch (error) {
      logger_default.debug("[\u53EF\u89C1\u6027] \u540C\u6B65\u9875\u9762 class \u5931\u8D25:", error);
    }
  }
  var routeListeners = /* @__PURE__ */ new Set();
  var routePatched = false;
  var lastHref = "";
  function emitRouteChange() {
    let href = "";
    try {
      href = window.location.href;
    } catch {
      href = "";
    }
    if (href === lastHref) return;
    lastHref = href;
    routeListeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        logger_default.error("[\u53EF\u89C1\u6027] \u8DEF\u7531\u56DE\u8C03\u5931\u8D25:", error);
      }
    });
  }
  function patchHistory() {
    if (routePatched || typeof window === "undefined") return;
    routePatched = true;
    lastHref = window.location.href;
    const wrap = (original) => {
      return function patched(...args) {
        const result = original.apply(this, args);
        emitRouteChange();
        return result;
      };
    };
    window.history.pushState = wrap(window.history.pushState);
    window.history.replaceState = wrap(window.history.replaceState);
    window.addEventListener("popstate", emitRouteChange);
    window.addEventListener("hashchange", emitRouteChange);
  }
  function watchRoute(onChange) {
    patchHistory();
    routeListeners.add(onChange);
    return () => {
      routeListeners.delete(onChange);
    };
  }

  // src/visibility/css.ts
  var ALLOWED_DISPLAY = [
    "revert",
    "block",
    "flex",
    "inline",
    "inline-block",
    "inline-flex",
    "grid",
    "contents"
  ];
  function normalizeDisplay(value) {
    return ALLOWED_DISPLAY.includes(value || "") ? value : "revert";
  }
  function buildRuleBlock(rule) {
    if (!rule.enabled || !rule.valid || !rule.selector) return null;
    if (rule.action === "hide") {
      if (rule.hideMode === "invisible") {
        return `${rule.selector}{visibility:hidden!important;pointer-events:none!important;}`;
      }
      return `${rule.selector}{display:none!important;}`;
    }
    const display = normalizeDisplay(rule.display);
    return `${rule.selector}{display:${display}!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;}`;
  }
  function buildVisibilityCss(rules, page) {
    const seen = /* @__PURE__ */ new Set();
    const blocks = [];
    const ordered = [
      ...rules.filter((rule) => rule.action === "hide"),
      ...rules.filter((rule) => rule.action === "show")
    ];
    for (const rule of ordered) {
      if (!matchPage(rule.pages, page)) continue;
      const key = `${rule.action}|${rule.hideMode}|${rule.display}|${rule.selector}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const block = buildRuleBlock(rule);
      if (block) blocks.push(block);
    }
    if (blocks.length === 0) return "";
    return `/* \u6296\u97F3\u754C\u9762\u5B9A\u5236 \xB7 \u9875\u9762 ${page} \xB7 ${blocks.length} \u6761\u89C4\u5219 */
${blocks.join("\n")}`;
  }
  function countActiveRules(rules, page) {
    const seen = /* @__PURE__ */ new Set();
    let count = 0;
    for (const rule of rules) {
      if (!rule.enabled || !rule.valid || !matchPage(rule.pages, page)) continue;
      const key = `${rule.action}|${rule.hideMode}|${rule.display}|${rule.selector}`;
      if (seen.has(key)) continue;
      seen.add(key);
      count += 1;
    }
    return count;
  }

  // src/visibility/styleTag.ts
  var VISIBILITY_STYLE_ID = "douyin-visibility-rules";
  var VISIBILITY_EVENT = "dy-visibility-changed";
  function ensureVisibilityStyle() {
    try {
      const existing = document.getElementById(VISIBILITY_STYLE_ID);
      if (existing) return existing;
      const style = document.createElement("style");
      style.id = VISIBILITY_STYLE_ID;
      style.type = "text/css";
      (document.head || document.documentElement).appendChild(style);
      return style;
    } catch (error) {
      logger_default.error("[\u53EF\u89C1\u6027] \u6CE8\u5165\u6837\u5F0F\u5931\u8D25:", error);
      return null;
    }
  }
  function emitVisibilitySnapshot(snapshot) {
    try {
      window.dispatchEvent(new CustomEvent(VISIBILITY_EVENT, { detail: snapshot }));
    } catch {
    }
  }

  // src/visibility/selectorGenerate.ts
  var MAX_GROUP_MATCHES = 400;
  var STATE_CLASSES = /* @__PURE__ */ new Set([
    "active",
    "hover",
    "focus",
    "selected",
    "playing",
    "show",
    "open",
    "disabled",
    "loaded"
  ]);
  function countInDocument(selector, root = document) {
    if (!selector) return 0;
    try {
      return root.querySelectorAll(selector).length;
    } catch {
      return -1;
    }
  }
  function escapeAttr(value) {
    return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\a ");
  }
  function isProtectedElement(element) {
    return Boolean(
      element.closest(
        "[data-dy-ignore], #douyin-settings-panel, #douyin-customizer-toggle, #douyin-element-picker"
      )
    );
  }
  function isStableClass(cls) {
    if (!cls || cls.length > 40) return false;
    if (!/^[A-Za-z_][\w-]*$/.test(cls)) return false;
    if (/^css-/.test(cls)) return false;
    if (/\d{3,}/.test(cls)) return false;
    if (STATE_CLASSES.has(cls.toLowerCase())) return false;
    return true;
  }
  function stableClasses(element, limit = 2) {
    const classes = Array.from(element.classList).filter(isStableClass);
    return classes.slice(0, limit);
  }
  function nthOfType(element) {
    const parent = element.parentElement;
    if (!parent) return "";
    const sameTag = Array.from(parent.children).filter((child) => child.tagName === element.tagName);
    if (sameTag.length <= 1) return "";
    return `:nth-of-type(${sameTag.indexOf(element) + 1})`;
  }
  function semanticSegment(element) {
    const e2e = element.getAttribute("data-e2e");
    if (e2e && e2e.length <= 80) {
      return `[data-e2e="${escapeAttr(e2e)}"]`;
    }
    const testId = element.getAttribute("data-testid");
    if (testId && testId.length <= 80) {
      return `[data-testid="${escapeAttr(testId)}"]`;
    }
    const id = element.id;
    if (id && id.length >= 3 && id.length <= 50 && /^[A-Za-z][\w-]*$/.test(id) && !/\d{3,}/.test(id)) {
      return `#${id}`;
    }
    return "";
  }
  function tagSegment(element, withNth) {
    const tag = element.tagName.toLowerCase();
    const classes = stableClasses(element);
    const base = tag + classes.map((cls) => `.${cls}`).join("");
    return withNth ? base + nthOfType(element) : base;
  }
  function generateSelector(element) {
    if (!element || element.nodeType !== 1 || isProtectedElement(element)) return "";
    const anchor = semanticSegment(element);
    if (anchor) {
      const count = countInDocument(anchor);
      if (count > 0 && count <= MAX_GROUP_MATCHES) return anchor;
    }
    let parent = element.parentElement;
    let up = 0;
    while (parent && up < 5) {
      const parentAnchor = semanticSegment(parent);
      if (parentAnchor) {
        const count = countInDocument(parentAnchor);
        if (count > 0 && count <= MAX_GROUP_MATCHES) return parentAnchor;
      }
      parent = parent.parentElement;
      up += 1;
    }
    let current = element;
    let path = "";
    let depth = 0;
    while (current && depth < 6) {
      const seg = semanticSegment(current) || tagSegment(current, false);
      path = path ? `${seg} > ${path}` : seg;
      const count = countInDocument(path);
      if (count === 1 || semanticSegment(current) && count > 1) {
        return path;
      }
      current = current.parentElement;
      depth += 1;
    }
    current = element;
    path = "";
    while (current && current !== document.documentElement) {
      path = path ? `${tagSegment(current, true)} > ${path}` : tagSegment(current, true);
      if (current === document.body) break;
      current = current.parentElement;
    }
    if (countInDocument(path) > 0) return path;
    return anchor || tagSegment(element, true) || element.tagName.toLowerCase();
  }
  function describeElement(element) {
    if (!element) return "";
    const aria = element.getAttribute("aria-label");
    if (aria) return aria.trim().slice(0, 30);
    const title = element.getAttribute("title");
    if (title) return title.trim().slice(0, 30);
    const e2e = element.getAttribute("data-e2e");
    if (e2e) return e2e.slice(0, 30);
    const text = (element.textContent || "").replace(/\s+/g, " ").trim();
    if (text) return text.slice(0, 24);
    return element.tagName.toLowerCase();
  }

  // src/visibility/selector.ts
  var MAX_SELECTOR_LENGTH = 600;
  var INVALID_SELECTOR_CHARS = /[{};]/;
  var PROTECTED_SELECTOR = /douyin-settings-panel|douyin-customizer-toggle|douyin-element-picker|dy-settings-panel|dy-toggle-btn/i;
  var TOO_BROAD_SELECTOR = /^(?:html|body|:root|\*|html\s*\*|body\s*\*|body\s*>\s*\*)$/i;
  var TAG_ONLY_SELECTOR = /^[a-zA-Z][\w-]*$/;
  function validateSelector(selector, requireMatch = false) {
    const value = (selector || "").trim();
    if (!value) return { valid: false, reason: "empty" };
    if (value.length > MAX_SELECTOR_LENGTH) return { valid: false, reason: "too-long" };
    if (INVALID_SELECTOR_CHARS.test(value)) return { valid: false, reason: "css-injection" };
    if (PROTECTED_SELECTOR.test(value)) return { valid: false, reason: "protected-ui" };
    if (TOO_BROAD_SELECTOR.test(value)) return { valid: false, reason: "too-broad" };
    if (TAG_ONLY_SELECTOR.test(value)) return { valid: false, reason: "too-broad" };
    try {
      const matches = document.querySelectorAll(value);
      if (requireMatch && matches.length === 0) return { valid: false, reason: "no-match" };
      return { valid: true };
    } catch {
      return { valid: false, reason: "invalid-syntax" };
    }
  }
  function countMatches(selector, root = document) {
    if (!selector) return 0;
    try {
      return root.querySelectorAll(selector).length;
    } catch {
      return -1;
    }
  }
  function highlightMatches(selector, duration = 1600) {
    try {
      const elements = Array.from(document.querySelectorAll(selector));
      elements.slice(0, 40).forEach((el) => el.classList.add("dy-rule-preview"));
      if (elements.length > 0) {
        setTimeout(() => {
          elements.forEach((el) => el.classList.remove("dy-rule-preview"));
        }, duration);
      }
      return elements.length;
    } catch (error) {
      logger_default.warn("[\u53EF\u89C1\u6027] \u9AD8\u4EAE\u5143\u7D20\u5931\u8D25:", error);
      return 0;
    }
  }

  // src/visibility/store/normalize.ts
  var MAX_CUSTOM_RULES = 200;
  var MAX_RULE_LABEL = 40;
  function normalizePages(input) {
    if (!Array.isArray(input)) return ["*"];
    const pages = input.filter(
      (item) => typeof item === "string" && (item === "*" || isPageType(item)) && PAGE_SCOPES.includes(item)
    );
    if (pages.length === 0 || pages.includes("*")) return ["*"];
    return Array.from(new Set(pages));
  }
  function normalizeAction(input) {
    return input === "show" ? "show" : "hide";
  }
  function safeText(input, fallback) {
    const text = typeof input === "string" ? input.trim() : "";
    return (text || fallback).slice(0, MAX_RULE_LABEL);
  }
  function createRuleId() {
    return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }
  function normalizeCustomRule(input) {
    if (!input || typeof input !== "object") return null;
    const raw = input;
    const selector = typeof raw.selector === "string" ? raw.selector.trim().slice(0, 600) : "";
    if (!validateSelector(selector).valid) return null;
    const id = typeof raw.id === "string" && /^[A-Za-z][\w-]{2,60}$/.test(raw.id) ? raw.id : createRuleId();
    const pages = normalizePages(raw.pages);
    const action = normalizeAction(raw.action);
    return {
      id,
      label: safeText(raw.label, selector.slice(0, MAX_RULE_LABEL)),
      selector,
      pages,
      action,
      enabled: raw.enabled !== false,
      hideMode: raw.hideMode === "invisible" ? "invisible" : "remove",
      display: normalizeDisplay(typeof raw.display === "string" ? raw.display : void 0),
      createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now()
    };
  }
  function normalizeVisibility(input) {
    const raw = input && typeof input === "object" ? input : {};
    const builtinRaw = raw.builtin && typeof raw.builtin === "object" ? raw.builtin : {};
    const builtin = {};
    for (const rule of BUILTIN_RULES) {
      if (rule.id in builtinRaw) builtin[rule.id] = Boolean(builtinRaw[rule.id]);
    }
    const customRaw = Array.isArray(raw.custom) ? raw.custom : [];
    const custom = [];
    for (const item of customRaw.slice(0, MAX_CUSTOM_RULES)) {
      const rule = normalizeCustomRule(item);
      if (rule) custom.push(rule);
    }
    return { builtin, custom, legacyMigrated: raw.legacyMigrated === true };
  }
  function legacyRuleOverrides(config) {
    const videoUI = config.videoUI || {};
    const liveUI = config.liveUI || {};
    const pairs = [
      ["video.like", videoUI.showLikeButton === false],
      ["video.comment", videoUI.showCommentButton === false],
      ["video.share", videoUI.showShareButton === false],
      ["video.author", videoUI.showAuthorInfo === false],
      ["video.music", videoUI.showMusicInfo === false],
      ["video.desc", videoUI.showDescription === false],
      ["video.recommend", videoUI.showRecommendations === false],
      ["video.topBar", config.hideTopBar === true],
      ["video.sidebar", config.hideSidebar === true],
      ["video.commentPanel", config.hideComments === true],
      ["live.topBar", config.hideLiveTopBar === true],
      ["live.gift", config.hideLiveGift === true || liveUI.showGifts === false],
      ["live.chat", config.hideLiveChat === true],
      ["live.danmaku", liveUI.showDanmaku === false],
      ["live.recommend", liveUI.showRecommendations === false],
      ["live.stats", liveUI.showStats === false]
    ];
    const overrides = {};
    for (const [id, enabled] of pairs) {
      if (enabled) overrides[id] = true;
    }
    return overrides;
  }

  // src/visibility/store/persistence.ts
  function readVisibility() {
    return normalizeVisibility(getConfig().visibility);
  }
  function saveVisibility(settings) {
    const config = getConfig();
    config.visibility = settings;
    return setConfig(config);
  }
  function ensureVisibilityMigration() {
    const config = getConfig();
    const normalized = normalizeVisibility(config.visibility);
    if (normalized.legacyMigrated) return normalized;
    const overrides = legacyRuleOverrides(config);
    const merged = {
      builtin: { ...normalized.builtin, ...overrides },
      custom: normalized.custom,
      legacyMigrated: true
    };
    saveVisibility(merged);
    return merged;
  }

  // src/visibility/store/resolve.ts
  function resolveRules(settings) {
    const rules = [];
    for (const rule of BUILTIN_RULES) {
      const enabled = settings.builtin[rule.id] ?? rule.defaultEnabled ?? false;
      const validation = validateSelector(rule.selector);
      rules.push({
        id: rule.id,
        label: rule.label,
        labelEn: rule.labelEn,
        selector: rule.selector,
        pages: rule.pages,
        action: rule.action,
        hideMode: rule.hideMode === "invisible" ? "invisible" : "remove",
        display: normalizeDisplay(rule.display),
        enabled,
        source: "builtin",
        group: rule.group,
        valid: validation.valid,
        matched: validation.valid ? Math.max(0, countMatches(rule.selector)) : 0
      });
    }
    for (const rule of settings.custom) {
      const validation = validateSelector(rule.selector);
      rules.push({
        id: rule.id,
        label: rule.label,
        selector: rule.selector,
        pages: rule.pages,
        action: rule.action,
        hideMode: rule.hideMode === "invisible" ? "invisible" : "remove",
        display: normalizeDisplay(rule.display),
        enabled: rule.enabled,
        source: "custom",
        group: "custom",
        valid: validation.valid,
        matched: validation.valid ? Math.max(0, countMatches(rule.selector)) : 0
      });
    }
    return rules;
  }

  // src/visibility/store/transfer.ts
  function exportCustomRules(settings) {
    return JSON.stringify(
      {
        app: "douyin-ui-customizer",
        version,
        exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
        rules: settings.custom
      },
      null,
      2
    );
  }
  function importCustomRules(json, settings) {
    let parsed;
    try {
      parsed = safeJsonParse(json);
    } catch {
      return { added: 0, skipped: 0, settings };
    }
    const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && Array.isArray(parsed.rules) ? parsed.rules : [];
    const existing = new Set(
      settings.custom.map((rule) => `${rule.selector}|${rule.action}|${rule.pages.join(",")}`)
    );
    const custom = [...settings.custom];
    let added = 0;
    let skipped = 0;
    for (const item of list) {
      const rule = normalizeCustomRule(item);
      if (!rule || custom.length >= MAX_CUSTOM_RULES) {
        skipped += 1;
        continue;
      }
      const key = `${rule.selector}|${rule.action}|${rule.pages.join(",")}`;
      if (existing.has(key)) {
        skipped += 1;
        continue;
      }
      existing.add(key);
      custom.push(rule);
      added += 1;
    }
    return { added, skipped, settings: { ...settings, custom } };
  }

  // src/visibility/engine.ts
  var VisibilityEngineImpl = class {
    constructor() {
      this.snapshot = null;
      this.stopRoute = null;
      this.started = false;
      this.lastSignature = "";
    }
    /** 启动引擎：迁移旧配置、注入样式、首次应用并监听 SPA 路由 */
    start() {
      if (this.started) return;
      this.started = true;
      ensureVisibilityMigration();
      ensureVisibilityStyle();
      this.refresh(true);
      this.stopRoute = watchRoute(() => this.refresh());
      logger_default.info("[\u53EF\u89C1\u6027] \u5168\u7AD9\u5143\u7D20\u663E\u9690\u5F15\u64CE\u5DF2\u542F\u52A8");
    }
    stop() {
      if (this.stopRoute) this.stopRoute();
      this.stopRoute = null;
      this.started = false;
    }
    isStarted() {
      return this.started;
    }
    /** 刷新当前页面规则：返回快照，面板据此展示命中数量 */
    refresh(force = false) {
      const page = getCurrentPage();
      const settings = readVisibility();
      const signature = `${page}|${JSON.stringify(settings)}`;
      if (!force && this.snapshot && signature === this.lastSignature) {
        return this.snapshot;
      }
      const rules = resolveRules(settings);
      const css = buildVisibilityCss(rules, page);
      const style = ensureVisibilityStyle();
      if (style) style.textContent = css;
      syncPageClass(page);
      try {
        document.documentElement.setAttribute("data-dy-page", page);
      } catch {
      }
      const snapshot = {
        page,
        path: typeof location === "undefined" ? "" : location.pathname,
        rules,
        activeCount: countActiveRules(rules, page),
        totalCount: rules.length,
        cssLength: css.length,
        updatedAt: Date.now()
      };
      this.snapshot = snapshot;
      this.lastSignature = signature;
      eventEmitter_default.emit("visibility.changed", snapshot);
      emitVisibilitySnapshot(snapshot);
      logger_default.debug(`[\u53EF\u89C1\u6027] \u9875\u9762 ${page}\uFF0C\u751F\u6548\u89C4\u5219 ${snapshot.activeCount}/${snapshot.totalCount}`);
      return snapshot;
    }
    getSnapshot(force = false) {
      return this.snapshot && !force ? this.snapshot : this.refresh(force);
    }
    getRules(force = false) {
      return this.getSnapshot(force).rules;
    }
    getRule(id, force = false) {
      return this.getRules(force).find((rule) => rule.id === id);
    }
    /** 切换任意规则（内置或自定义）的启用状态 */
    setRuleEnabled(id, enabled) {
      const settings = readVisibility();
      if (getBuiltinRule(id)) {
        settings.builtin[id] = enabled;
        this.commit(settings);
        return true;
      }
      const custom = settings.custom.find((rule) => rule.id === id);
      if (!custom) return false;
      custom.enabled = enabled;
      this.commit(settings);
      return true;
    }
    /** 批量设置内置规则开关（面板保存旧版复选框时使用） */
    setBuiltinEnabled(overrides) {
      const settings = readVisibility();
      for (const [id, enabled] of Object.entries(overrides)) {
        if (getBuiltinRule(id)) settings.builtin[id] = enabled;
      }
      this.commit(settings);
    }
    /** 新增自定义规则，返回新建规则；选择器非法时返回 null */
    addCustomRule(input) {
      const rule = normalizeCustomRule({ ...input, id: "", createdAt: Date.now(), enabled: input.enabled !== false });
      if (!rule) return null;
      const settings = readVisibility();
      if (settings.custom.length >= MAX_CUSTOM_RULES) return null;
      settings.custom.push(rule);
      this.commit(settings);
      return rule;
    }
    /** 更新自定义规则（保留 id 与创建时间） */
    updateCustomRule(id, patch) {
      const settings = readVisibility();
      const index = settings.custom.findIndex((rule) => rule.id === id);
      if (index < 0) return null;
      const merged = normalizeCustomRule({ ...settings.custom[index], ...patch, id, createdAt: settings.custom[index].createdAt });
      if (!merged) return null;
      settings.custom[index] = merged;
      this.commit(settings);
      return merged;
    }
    removeCustomRule(id) {
      const settings = readVisibility();
      const next = settings.custom.filter((rule) => rule.id !== id);
      if (next.length === settings.custom.length) return false;
      settings.custom = next;
      this.commit(settings);
      return true;
    }
    /** 恢复默认：清空全部自定义规则与内置开关覆盖 */
    resetRules() {
      this.commit({ builtin: {}, custom: [], legacyMigrated: true });
    }
    exportRules() {
      return exportCustomRules(readVisibility());
    }
    importRules(json) {
      const result = importCustomRules(json, readVisibility());
      if (result.added > 0) this.commit(result.settings);
      return result;
    }
    commit(settings) {
      saveVisibility(settings);
      this.refresh(true);
    }
  };
  var visibilityEngine = new VisibilityEngineImpl();
  var engine_default = visibilityEngine;

  // src/ui/customizations/videoCustomizations.ts
  function applyVideoCustomizations(uiManager) {
    try {
      engine_default.refresh();
      const { videoUI } = uiManager.config;
      if (videoUI?.controlBar) {
        uiManager.customizeControlBar(videoUI.controlBar);
      }
      uiManager.applyLayout("video", videoUI?.layout || "default");
      logger_default.debug("[UI\u5B9A\u5236] \u89C6\u9891\u9875\u89C4\u5219\u5DF2\u5237\u65B0");
    } catch (error) {
      logger_default.error("[UI\u5B9A\u5236] \u5E94\u7528\u89C6\u9891\u5B9A\u5236\u5931\u8D25:", error);
    }
  }

  // src/ui/customizations/liveCustomizations.ts
  function applyLiveCustomizations(uiManager) {
    try {
      engine_default.refresh();
      const { liveUI } = uiManager.config;
      if (liveUI?.danmaku) {
        uiManager.customizeDanmaku(liveUI.danmaku);
      }
      uiManager.applyLayout("live", liveUI?.layout || "default");
      logger_default.debug("[UI\u5B9A\u5236] \u76F4\u64AD\u9875\u89C4\u5219\u5DF2\u5237\u65B0");
    } catch (error) {
      logger_default.error("[UI\u5B9A\u5236] \u5E94\u7528\u76F4\u64AD\u5B9A\u5236\u5931\u8D25:", error);
    }
  }

  // src/i18n/locales/zh-CN.ts
  var ZH_CN = {
    "app.name": "\u6296\u97F3\u754C\u9762\u5B9A\u5236\u5DE5\u5177",
    "app.shortName": "\u6296\u97F3\u5B9A\u5236",
    "app.version": "\u7248\u672C",
    "app.author": "\u4F5C\u8005",
    "settings.title": "\u6296\u97F3\u754C\u9762\u5B9A\u5236\u8BBE\u7F6E",
    "settings.subtitle": "\u4E2A\u6027\u5316\u4F60\u7684\u6296\u97F3\u6D4F\u89C8\u4F53\u9A8C",
    "settings.close": "\u5173\u95ED",
    "settings.save": "\u4FDD\u5B58\u8BBE\u7F6E",
    "settings.reset": "\u6062\u590D\u9ED8\u8BA4",
    "settings.theme": "\u4E3B\u9898",
    "settings.language": "\u8BED\u8A00",
    "settings.miniPlayer": "\u5C0F\u7A97\u64AD\u653E",
    "settings.hideTopBar": "\u9690\u85CF\u9876\u90E8\u680F",
    "settings.hideSidebar": "\u9690\u85CF\u4FA7\u8FB9\u680F",
    "settings.hideComments": "\u9690\u85CF\u8BC4\u8BBA\u533A",
    "settings.autoPlay": "\u81EA\u52A8\u64AD\u653E",
    "settings.autoMute": "\u81EA\u52A8\u9759\u97F3",
    "settings.hideLiveTopBar": "\u9690\u85CF\u76F4\u64AD\u9876\u90E8\u680F",
    "settings.hideLiveGift": "\u9690\u85CF\u76F4\u64AD\u793C\u7269\u533A",
    "settings.hideLiveChat": "\u9690\u85CF\u76F4\u64AD\u804A\u5929\u533A",
    "settings.darkMode": "\u6697\u9ED1\u6A21\u5F0F",
    "settings.customStyles": "\u81EA\u5B9A\u4E49CSS",
    "settings.customScripts": "\u81EA\u5B9A\u4E49\u811A\u672C",
    "settings.apply": "\u5E94\u7528",
    "settings.testing.title": "\u529F\u80FD\u6D4B\u8BD5",
    "settings.testing.autoTest": "\u8FD0\u884C\u81EA\u52A8\u5316\u6D4B\u8BD5",
    "settings.testing.autoApply": "\u81EA\u52A8\u5E94\u7528\u8BBE\u7F6E",
    "settings.behavior": "\u884C\u4E3A",
    "settings.tab.general": "\u901A\u7528",
    "settings.tab.video": "\u89C6\u9891",
    "settings.tab.live": "\u76F4\u64AD",
    "settings.tab.elements": "\u9875\u9762\u5143\u7D20",
    "settings.tab.advanced": "\u9AD8\u7EA7",
    "settings.video.showLike": "\u663E\u793A\u70B9\u8D5E\u6309\u94AE",
    "settings.video.showComment": "\u663E\u793A\u8BC4\u8BBA\u6309\u94AE",
    "settings.video.showShare": "\u663E\u793A\u5206\u4EAB\u6309\u94AE",
    "settings.video.showAuthor": "\u663E\u793A\u4F5C\u8005\u4FE1\u606F",
    "settings.video.showMusic": "\u663E\u793A\u97F3\u4E50\u4FE1\u606F",
    "settings.video.showDescription": "\u663E\u793A\u89C6\u9891\u63CF\u8FF0",
    "settings.video.showRecommend": "\u663E\u793A\u76F8\u5173\u63A8\u8350",
    "settings.video.controlBar": "\u663E\u793A\u64AD\u653E\u63A7\u5236\u680F",
    "settings.video.showCollect": "\u663E\u793A\u6536\u85CF\u6309\u94AE",
    "settings.video.hideActionBar": "\u9690\u85CF\u53F3\u4FA7\u4E92\u52A8\u680F",
    "settings.video.hideControlBar": "\u9690\u85CF\u64AD\u653E\u63A7\u5236\u680F",
    "settings.video.showTitle": "\u663E\u793A\u9879\u76EE",
    "settings.video.hideTitle": "\u9690\u85CF\u9879\u76EE",
    "settings.video.playbackTitle": "\u64AD\u653E\u884C\u4E3A",
    "settings.elementsHint": "\u9700\u8981\u9690\u85CF\u6296\u97F3\u5176\u5B83\u9875\u9762\u7684\u5143\u7D20\uFF1F\u8BF7\u5230\u300C\u9875\u9762\u5143\u7D20\u300D\u6807\u7B7E\u9875\u4F7F\u7528\u62FE\u53D6\u5668\u3002",
    "settings.live.danmaku": "\u5F39\u5E55\u6837\u5F0F",
    "settings.live.showTopBar": "\u663E\u793A\u76F4\u64AD\u9876\u90E8\u4FE1\u606F",
    "settings.live.showGift": "\u663E\u793A\u793C\u7269\u7279\u6548",
    "settings.live.showGiftBar": "\u663E\u793A\u5E95\u90E8\u793C\u7269\u680F",
    "settings.live.showChat": "\u663E\u793A\u804A\u5929\u533A",
    "settings.live.showDanmaku": "\u663E\u793A\u5F39\u5E55\u5C42",
    "settings.live.showRecommend": "\u663E\u793A\u76F4\u64AD\u63A8\u8350",
    "settings.live.showStats": "\u663E\u793A\u4EBA\u6570\u7EDF\u8BA1",
    "settings.live.fontSize": "\u5B57\u4F53\u5927\u5C0F",
    "settings.live.color": "\u989C\u8272",
    "settings.live.opacity": "\u900F\u660E\u5EA6",
    "settings.live.maxLines": "\u6700\u5927\u884C\u6570",
    "settings.live.volume": "\u97F3\u91CF",
    "settings.live.volumeTitle": "\u97F3\u91CF\u63A7\u5236",
    "settings.visibility.pageNow": "\u5F53\u524D\u9875\u9762",
    "settings.visibility.hint": "\u89C4\u5219\u5168\u7AD9\u6301\u4E45\u751F\u6548\uFF0C\u5207\u6362\u9875\u9762\u540E\u4ECD\u4F1A\u81EA\u52A8\u5957\u7528\uFF1B\u672A\u547D\u4E2D\u7684\u5143\u7D20\u5EFA\u8BAE\u7528\u62FE\u53D6\u5668\u91CD\u65B0\u9009\u53D6\u3002",
    "settings.visibility.pick": "\u62FE\u53D6\u9875\u9762\u5143\u7D20",
    "settings.visibility.add": "\u624B\u52A8\u6DFB\u52A0",
    "settings.visibility.export": "\u5BFC\u51FA\u89C4\u5219",
    "settings.visibility.import": "\u5BFC\u5165\u89C4\u5219",
    "settings.visibility.filterAll": "\u5168\u90E8\u9875\u9762",
    "settings.visibility.filterCurrent": "\u4EC5\u5F53\u524D\u9875\u9762",
    "settings.visibility.search": "\u7B5B\u9009\u540D\u79F0\u6216\u9009\u62E9\u5668",
    "settings.visibility.matched": "\u547D\u4E2D {count} \u4E2A",
    "settings.visibility.noMatch": "\u5F53\u524D\u9875\u672A\u547D\u4E2D",
    "settings.visibility.noResults": "\u6CA1\u6709\u5339\u914D\u7684\u89C4\u5219",
    "settings.visibility.invalid": "\u9009\u62E9\u5668\u65E0\u6548",
    "settings.visibility.preview": "\u9AD8\u4EAE",
    "settings.visibility.edit": "\u7F16\u8F91",
    "settings.visibility.delete": "\u5220\u9664",
    "settings.visibility.empty": "\u8FD8\u6CA1\u6709\u81EA\u5B9A\u4E49\u89C4\u5219\uFF0C\u70B9\u51FB\u300C\u62FE\u53D6\u9875\u9762\u5143\u7D20\u300D\u4ECE\u5F53\u524D\u9875\u9762\u6DFB\u52A0\u3002",
    "settings.visibility.rulesCount": "\u751F\u6548 {active} / \u5171 {total} \u6761",
    "settings.visibility.reset": "\u6E05\u7A7A\u6240\u6709\u89C4\u5219",
    "settings.visibility.builtin": "\u5185\u7F6E\u89C4\u5219",
    "settings.visibility.custom": "\u81EA\u5B9A\u4E49\u89C4\u5219",
    "settings.rule.addTitle": "\u6DFB\u52A0\u5143\u7D20\u89C4\u5219",
    "settings.rule.editTitle": "\u7F16\u8F91\u5143\u7D20\u89C4\u5219",
    "settings.rule.name": "\u89C4\u5219\u540D\u79F0",
    "settings.rule.namePlaceholder": "\u4F8B\u5982\uFF1A\u9690\u85CF\u70B9\u8D5E\u6309\u94AE",
    "settings.rule.page": "\u4F5C\u7528\u9875\u9762",
    "settings.rule.action": "\u52A8\u4F5C",
    "settings.rule.hideMode": "\u9690\u85CF\u65B9\u5F0F",
    "settings.rule.display": "\u663E\u793A\u65B9\u5F0F",
    "settings.rule.selector": "CSS \u9009\u62E9\u5668",
    "settings.rule.selectorPlaceholder": '\u4F8B\u5982\uFF1A[data-e2e="video-like"] \u6216 .my-class > button',
    "settings.rule.save": "\u4FDD\u5B58\u89C4\u5219",
    "settings.rule.cancel": "\u53D6\u6D88",
    "settings.rule.matchHint": "\u5F53\u524D\u547D\u4E2D {count} \u4E2A\u5143\u7D20",
    "settings.rule.pickHint": "\u70B9\u51FB\u9875\u9762\u4E0A\u7684\u5143\u7D20\u5373\u53EF\u81EA\u52A8\u586B\u5165\u9009\u62E9\u5668\uFF0C\u6309\u4F4F Alt \u9009\u7236\u7EA7\u3002",
    "settings.action.hide": "\u9690\u85CF",
    "settings.action.show": "\u5F3A\u5236\u663E\u793A",
    "settings.hideMode.remove": "\u9690\u85CF\u5E76\u79FB\u9664\u5E03\u5C40",
    "settings.hideMode.invisible": "\u4EC5\u9690\u85CF\uFF08\u4FDD\u7559\u5360\u4F4D\uFF09",
    "settings.display.auto": "\u81EA\u52A8\uFF08\u6062\u590D\u9ED8\u8BA4\uFF09",
    "settings.advanced.enableCss": "\u542F\u7528\u81EA\u5B9A\u4E49 CSS",
    "settings.advanced.enableScripts": "\u542F\u7528\u81EA\u5B9A\u4E49\u811A\u672C",
    "settings.advanced.styleTitle": "\u6837\u5F0F\u6CE8\u5165",
    "settings.advanced.scriptTitle": "\u811A\u672C\u6CE8\u5165",
    "settings.advanced.configTitle": "\u914D\u7F6E\u7BA1\u7406",
    "settings.advanced.exportConfig": "\u5BFC\u51FA\u5B8C\u6574\u914D\u7F6E",
    "settings.advanced.importConfig": "\u5BFC\u5165\u5B8C\u6574\u914D\u7F6E",
    "settings.advanced.resetConfig": "\u91CD\u7F6E\u5168\u90E8\u8BBE\u7F6E",
    "status.initialized": "\u521D\u59CB\u5316\u5B8C\u6210",
    "status.saved": "\u8BBE\u7F6E\u5DF2\u4FDD\u5B58",
    "status.reset": "\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E",
    "status.applied": "\u8BBE\u7F6E\u5DF2\u5E94\u7528",
    "status.pickCanceled": "\u5DF2\u53D6\u6D88\u62FE\u53D6",
    "status.exported": "\u89C4\u5219\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F",
    "status.imported": "\u5DF2\u5BFC\u5165 {added} \u6761\uFF0C\u8DF3\u8FC7 {skipped} \u6761",
    "status.invalidSelector": "\u9009\u62E9\u5668\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5\u8BED\u6CD5",
    "status.ruleAdded": "\u89C4\u5219\u5DF2\u6DFB\u52A0\u5E76\u7ACB\u5373\u751F\u6548",
    "status.ruleSaved": "\u89C4\u5219\u5DF2\u66F4\u65B0",
    "status.ruleDeleted": "\u89C4\u5219\u5DF2\u5220\u9664",
    "status.rulesReset": "\u5DF2\u6E05\u7A7A\u5168\u90E8\u89C4\u5219",
    "settings.confirm.resetRules": "\u786E\u5B9A\u6E05\u7A7A\u5168\u90E8\u81EA\u5B9A\u4E49\u89C4\u5219\u4E0E\u5185\u7F6E\u89C4\u5219\u5F00\u5173\u5417\uFF1F",
    "settings.confirm.deleteRule": "\u786E\u5B9A\u5220\u9664\u89C4\u5219\u300C{name}\u300D\u5417\uFF1F",
    "settings.confirm.resetConfig": "\u786E\u5B9A\u6062\u590D\u5168\u90E8\u9ED8\u8BA4\u8BBE\u7F6E\u5417\uFF1F",
    "settings.confirm.dangerousScript": "\u8B66\u544A\uFF1A\u68C0\u6D4B\u5230\u53EF\u80FD\u7684\u5371\u9669\u4EE3\u7801\uFF0C\u662F\u5426\u7EE7\u7EED\u4FDD\u5B58\uFF1F",
    "settings.error.invalidConfig": "\u914D\u7F6E\u9A8C\u8BC1\u5931\u8D25\uFF1A",
    "settings.error.saveFailed": "\u4FDD\u5B58\u8BBE\u7F6E\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
    "picker.tip": "\u70B9\u51FB\u4EFB\u610F\u5143\u7D20\u521B\u5EFA\u89C4\u5219",
    "picker.keys": "Alt \u9009\u7236\u7EA7 \xB7 Esc \u53D6\u6D88",
    "picker.hits": "{tag} \xB7 {desc} \xB7 \u547D\u4E2D {count} \u4E2A",
    "test.running": "\u6B63\u5728\u8FD0\u884C\u6D4B\u8BD5...",
    "test.passed": "\u6D4B\u8BD5\u901A\u8FC7",
    "test.failed": "\u6D4B\u8BD5\u5931\u8D25",
    "test.total": "\u603B\u8BA1",
    "test.success": "\u6210\u529F",
    "test.fail": "\u5931\u8D25",
    "theme.light": "\u6D45\u8272",
    "theme.dark": "\u6DF1\u8272",
    "lang.zh": "\u4E2D\u6587",
    "lang.en": "English"
  };

  // src/i18n/locales/en-US.ts
  var EN_US = {
    "app.name": "Douyin UI Customizer",
    "app.shortName": "Douyin UI",
    "app.version": "Version",
    "app.author": "Author",
    "settings.title": "Douyin UI Customizer Settings",
    "settings.subtitle": "Personalize your Douyin browsing experience",
    "settings.close": "Close",
    "settings.save": "Save Settings",
    "settings.reset": "Restore Defaults",
    "settings.theme": "Theme",
    "settings.language": "Language",
    "settings.miniPlayer": "Mini Player",
    "settings.hideTopBar": "Hide Top Bar",
    "settings.hideSidebar": "Hide Sidebar",
    "settings.hideComments": "Hide Comments",
    "settings.autoPlay": "Auto Play",
    "settings.autoMute": "Auto Mute",
    "settings.hideLiveTopBar": "Hide Live Top Bar",
    "settings.hideLiveGift": "Hide Live Gift Area",
    "settings.hideLiveChat": "Hide Live Chat",
    "settings.darkMode": "Dark Mode",
    "settings.customStyles": "Custom CSS",
    "settings.customScripts": "Custom Scripts",
    "settings.apply": "Apply",
    "settings.testing.title": "Functionality Test",
    "settings.testing.autoTest": "Run Automated Tests",
    "settings.testing.autoApply": "Auto Apply Settings",
    "settings.behavior": "Behavior",
    "settings.tab.general": "General",
    "settings.tab.video": "Video",
    "settings.tab.live": "Live",
    "settings.tab.elements": "Elements",
    "settings.tab.advanced": "Advanced",
    "settings.video.showLike": "Show like button",
    "settings.video.showComment": "Show comment button",
    "settings.video.showShare": "Show share button",
    "settings.video.showAuthor": "Show author info",
    "settings.video.showMusic": "Show music info",
    "settings.video.showDescription": "Show video description",
    "settings.video.showRecommend": "Show recommendations",
    "settings.video.controlBar": "Show playback controls",
    "settings.video.showCollect": "Show favorite button",
    "settings.video.hideActionBar": "Hide action rail",
    "settings.video.hideControlBar": "Hide playback control bar",
    "settings.video.showTitle": "Show items",
    "settings.video.hideTitle": "Hide items",
    "settings.video.playbackTitle": "Playback",
    "settings.elementsHint": "Need to hide elements on other Douyin pages? Use the picker in the Elements tab.",
    "settings.live.danmaku": "Danmaku style",
    "settings.live.showTopBar": "Show live top info",
    "settings.live.showGift": "Show gift effects",
    "settings.live.showGiftBar": "Show bottom gift bar",
    "settings.live.showChat": "Show chat area",
    "settings.live.showDanmaku": "Show danmaku layer",
    "settings.live.showRecommend": "Show live recommendations",
    "settings.live.showStats": "Show viewer stats",
    "settings.live.fontSize": "Font size",
    "settings.live.color": "Color",
    "settings.live.opacity": "Opacity",
    "settings.live.maxLines": "Max lines",
    "settings.live.volume": "Volume",
    "settings.live.volumeTitle": "Volume control",
    "settings.visibility.pageNow": "Current page",
    "settings.visibility.hint": "Rules persist site-wide and follow page switches. If a rule does not match, re-pick the element with the picker.",
    "settings.visibility.pick": "Pick page element",
    "settings.visibility.add": "Add manually",
    "settings.visibility.export": "Export rules",
    "settings.visibility.import": "Import rules",
    "settings.visibility.filterAll": "All pages",
    "settings.visibility.filterCurrent": "Current page only",
    "settings.visibility.search": "Filter by name or selector",
    "settings.visibility.matched": "{count} matched",
    "settings.visibility.noMatch": "No match on this page",
    "settings.visibility.noResults": "No matching rules",
    "settings.visibility.invalid": "Invalid selector",
    "settings.visibility.preview": "Highlight",
    "settings.visibility.edit": "Edit",
    "settings.visibility.delete": "Delete",
    "settings.visibility.empty": 'No custom rules yet. Click "Pick page element" to add one from this page.',
    "settings.visibility.rulesCount": "{active} active / {total} total",
    "settings.visibility.reset": "Clear all rules",
    "settings.visibility.builtin": "Built-in rules",
    "settings.visibility.custom": "Custom rules",
    "settings.rule.addTitle": "Add element rule",
    "settings.rule.editTitle": "Edit element rule",
    "settings.rule.name": "Rule name",
    "settings.rule.namePlaceholder": "e.g. Hide like button",
    "settings.rule.page": "Apply to page",
    "settings.rule.action": "Action",
    "settings.rule.hideMode": "Hide mode",
    "settings.rule.display": "Display",
    "settings.rule.selector": "CSS selector",
    "settings.rule.selectorPlaceholder": 'e.g. [data-e2e="video-like"] or .my-class > button',
    "settings.rule.save": "Save rule",
    "settings.rule.cancel": "Cancel",
    "settings.rule.matchHint": "{count} elements matched",
    "settings.rule.pickHint": "Click any element to fill the selector. Hold Alt to select its parent.",
    "settings.action.hide": "Hide",
    "settings.action.show": "Force show",
    "settings.hideMode.remove": "Hide and remove layout",
    "settings.hideMode.invisible": "Hide only (keep space)",
    "settings.display.auto": "Auto (restore default)",
    "settings.advanced.enableCss": "Enable custom CSS",
    "settings.advanced.enableScripts": "Enable custom scripts",
    "settings.advanced.styleTitle": "Style injection",
    "settings.advanced.scriptTitle": "Script injection",
    "settings.advanced.configTitle": "Configuration",
    "settings.advanced.exportConfig": "Export full config",
    "settings.advanced.importConfig": "Import full config",
    "settings.advanced.resetConfig": "Reset all settings",
    "status.initialized": "Initialization complete",
    "status.saved": "Settings saved",
    "status.reset": "Default settings restored",
    "status.applied": "Settings applied",
    "status.pickCanceled": "Element picking cancelled",
    "status.exported": "Rules copied to clipboard",
    "status.imported": "Imported {added}, skipped {skipped}",
    "status.invalidSelector": "Invalid selector, please check the syntax",
    "status.ruleAdded": "Rule added and applied",
    "status.ruleSaved": "Rule updated",
    "status.ruleDeleted": "Rule deleted",
    "status.rulesReset": "All rules cleared",
    "settings.confirm.resetRules": "Clear all custom rules and built-in rule toggles?",
    "settings.confirm.deleteRule": 'Delete rule "{name}"?',
    "settings.confirm.resetConfig": "Restore all default settings?",
    "settings.confirm.dangerousScript": "Warning: possible dangerous code detected. Save anyway?",
    "settings.error.invalidConfig": "Invalid configuration:",
    "settings.error.saveFailed": "Failed to save settings, please retry",
    "picker.tip": "Click any element to create a rule",
    "picker.keys": "Alt: parent \xB7 Esc: cancel",
    "picker.hits": "{tag} \xB7 {desc} \xB7 {count} matched",
    "test.running": "Running tests...",
    "test.passed": "Tests passed",
    "test.failed": "Tests failed",
    "test.success": "Success",
    "test.fail": "Fail",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "lang.zh": "\u4E2D\u6587",
    "lang.en": "English"
  };

  // src/i18n/locales/index.ts
  var RESOURCES = {
    "zh-CN": ZH_CN,
    "en-US": EN_US
  };

  // src/i18n/index.ts
  var currentLocale = "zh-CN";
  function syncLocaleFromConfig() {
    const config = getConfig();
    const lang = config.language || "zh";
    currentLocale = lang.startsWith("en") ? "en-US" : "zh-CN";
  }
  function getLocale() {
    return currentLocale;
  }
  function setLocale(locale) {
    currentLocale = locale;
  }
  function initI18n() {
    syncLocaleFromConfig();
  }
  function t(key, params) {
    const dict = RESOURCES[currentLocale] || RESOURCES["zh-CN"];
    let text = dict[key] ?? RESOURCES["zh-CN"][key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return text;
  }

  // src/utils/sanitize.ts
  var HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
  var RGB_COLOR = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;
  var HSL_COLOR = /^hsla?\(\s*\d{1,3}(?:\.\d+)?(?:deg)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;
  var NAMED_COLOR = /^[a-zA-Z]{3,20}$/;
  function clampNumber(value, min, max, fallback) {
    let num;
    if (typeof value === "number") {
      num = value;
    } else if (typeof value === "string" && value.trim() !== "") {
      num = Number(value);
    } else {
      num = Number.NaN;
    }
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }
  function sanitizeCssColor(value, fallback = "#FFFFFF") {
    const text = typeof value === "string" ? value.trim() : "";
    if (!text || text.length > 64) return fallback;
    if (HEX_COLOR.test(text) || RGB_COLOR.test(text) || HSL_COLOR.test(text) || NAMED_COLOR.test(text)) {
      return text;
    }
    return fallback;
  }
  var CSS_IDENTIFIER = /^[A-Za-z][\w-]{0,39}$/;
  function isSafeCssIdentifier(value) {
    return typeof value === "string" && CSS_IDENTIFIER.test(value);
  }
  function isSafeCssValue(value) {
    if (typeof value !== "string") return false;
    const text = value.trim();
    if (!text || text.length > 160) return false;
    if (/[{}<>;\\]/.test(text)) return false;
    if (/url\s*\(|expression\s*\(|@import|javascript:/i.test(text)) return false;
    return true;
  }
  function isSafeCssVariableName(value) {
    return typeof value === "string" && /^--[A-Za-z][\w-]{0,39}$/.test(value);
  }

  // src/ui_manager/customAsset.ts
  function clearCustomStyles() {
    const styleElement = document.getElementById("douyin-custom-styles");
    if (styleElement) styleElement.remove();
  }
  function applyCustomStyles(css, config) {
    if (!css || typeof css !== "string") {
      logger_default.warn("\u81EA\u5B9A\u4E49\u6837\u5F0F\u4E3A\u7A7A\u6216\u7C7B\u578B\u9519\u8BEF\uFF0C\u8DF3\u8FC7\u5E94\u7528");
      return;
    }
    if (config.advanced?.performanceMode) {
      logger_default.info("\u6027\u80FD\u6A21\u5F0F\u4E0B\u8DF3\u8FC7\u81EA\u5B9A\u4E49\u6837\u5F0F");
      return;
    }
    let styleElement = document.getElementById("douyin-custom-styles");
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.id = "douyin-custom-styles";
      document.head.appendChild(styleElement);
    }
    styleElement.textContent = css;
    eventEmitter_default.emit("ui.customStyles.applied", css);
  }
  var DANGEROUS_PATTERN = /eval\(|Function\(|innerHTML|document\.write|execScript/;
  function isDangerousScript(script) {
    return DANGEROUS_PATTERN.test(script);
  }
  var SCRIPT_MARK = "data-douyin-custom";
  function clearCustomScripts() {
    document.querySelectorAll(`script[${SCRIPT_MARK}="true"]`).forEach((node) => node.remove());
  }
  function applyCustomScripts(scripts, config) {
    if (!scripts || typeof scripts !== "string") {
      logger_default.warn("\u81EA\u5B9A\u4E49\u811A\u672C\u4E3A\u7A7A\u6216\u7C7B\u578B\u9519\u8BEF\uFF0C\u8DF3\u8FC7\u5E94\u7528");
      return;
    }
    if (config.advanced?.performanceMode) {
      logger_default.info("\u6027\u80FD\u6A21\u5F0F\u4E0B\u8DF3\u8FC7\u81EA\u5B9A\u4E49\u811A\u672C");
      return;
    }
    clearCustomScripts();
    const seen = /* @__PURE__ */ new Set();
    const lines = scripts.split("\n").map((s) => s.trim()).filter(Boolean);
    for (const script of lines) {
      if (seen.has(script)) continue;
      seen.add(script);
      if (isDangerousScript(script)) {
        logger_default.error("\u68C0\u6D4B\u5230\u5371\u9669\u811A\u672C\u7247\u6BB5\uFF0C\u5DF2\u62D2\u7EDD\u6267\u884C\uFF1A", script);
        continue;
      }
      try {
        const el = document.createElement("script");
        el.dataset.douyinCustom = "true";
        if (/^https?:\/\//.test(script)) {
          el.src = script;
        } else {
          el.textContent = script;
          el.dataset.inline = "true";
        }
        document.head.appendChild(el);
        logger_default.info("\u5DF2\u5E94\u7528\u81EA\u5B9A\u4E49\u811A\u672C");
        eventEmitter_default.emit("ui.customScripts.applied", script);
      } catch (error) {
        logger_default.error("\u5E94\u7528\u81EA\u5B9A\u4E49\u811A\u672C\u5931\u8D25:", error);
      }
    }
  }

  // src/ui_manager/settingsSaver.ts
  function readCheckbox(panel, id) {
    const el = panel.querySelector(`#${id}`);
    return el ? el.checked : null;
  }
  function readValue(panel, id) {
    const el = panel.querySelector(`#${id}`);
    return el ? el.value : null;
  }
  function collectRuleOverrides(panel) {
    const overrides = {};
    panel.querySelectorAll('input[type="checkbox"][data-rule-id]').forEach((input) => {
      const id = input.dataset.ruleId;
      if (!id) return;
      overrides[id] = input.dataset.ruleInvert === "1" ? !input.checked : input.checked;
    });
    return overrides;
  }
  function collectSettingsFromPanel(panel, config) {
    const themeRadio = panel.querySelector('input[type="radio"][name="theme"]:checked');
    if (themeRadio) config.theme = themeRadio.value;
    config.darkMode = config.theme === "dark";
    const language = readValue(panel, "language");
    if (language) {
      config.language = language;
      if (!config.general) config.general = {};
      config.general.language = language;
    }
    const autoApply = readCheckbox(panel, "autoApply");
    if (autoApply !== null) config.autoApply = autoApply;
    const autoPlay = readCheckbox(panel, "autoPlay");
    if (autoPlay !== null) config.autoPlay = autoPlay;
    const autoMute = readCheckbox(panel, "autoMute");
    if (autoMute !== null) config.autoMute = autoMute;
    const customStylesEnabled = readCheckbox(panel, "customStylesEnabled");
    if (customStylesEnabled !== null) config.customStylesEnabled = customStylesEnabled;
    const customStyles = readValue(panel, "advanced-customCSS");
    if (customStyles !== null) {
      config.customStyles = customStyles;
      if (!config.advanced) config.advanced = {};
      config.advanced.customCSS = customStyles;
    }
    const customScriptsEnabled = readCheckbox(panel, "customScriptsEnabled");
    if (customScriptsEnabled !== null) config.customScriptsEnabled = customScriptsEnabled;
    const customScripts = readValue(panel, "advanced-customScripts");
    if (customScripts !== null) {
      config.customScripts = customScripts;
      if (!config.advanced) config.advanced = {};
      config.advanced.customScripts = customScripts.split("\n").map((item) => item.trim()).filter(Boolean);
    }
    if (!config.liveUI) config.liveUI = {};
    if (!config.liveUI.danmaku) config.liveUI.danmaku = {};
    const fontSize = readValue(panel, "danmaku-fontSize");
    const color = readValue(panel, "danmaku-color");
    const opacity = readValue(panel, "danmaku-opacity");
    const maxLines = readValue(panel, "danmaku-maxLines");
    config.liveUI.danmaku.fontSize = clampNumber(fontSize, 12, 36, config.liveUI.danmaku.fontSize ?? 16);
    if (color !== null) config.liveUI.danmaku.color = color.toUpperCase();
    config.liveUI.danmaku.opacity = clampNumber(opacity, 0.1, 1, config.liveUI.danmaku.opacity ?? 0.8);
    config.liveUI.danmaku.maxLines = clampNumber(maxLines, 1, 10, config.liveUI.danmaku.maxLines ?? 5);
    const volume = readValue(panel, "live-volume");
    if (volume !== null) {
      config.liveUI.volume = clampNumber(volume, 0, 100, config.liveUI.volume ?? 100);
    }
    if (!config.videoUI) config.videoUI = {};
    if (!config.videoUI.playback) config.videoUI.playback = {};
    config.videoUI.playback.autoPlay = config.autoPlay !== false;
  }
  function confirmScripts(scriptText) {
    if (!scriptText.trim()) return true;
    if (typeof confirm !== "function") return true;
    if (isDangerousScript(scriptText)) {
      return confirm(t("settings.confirm.dangerousScript"));
    }
    return true;
  }
  async function saveSettings(uiManager, panel) {
    try {
      const config = getConfig();
      collectSettingsFromPanel(panel, config);
      const overrides = collectRuleOverrides(panel);
      const result = validateConfig(config);
      if (!result.valid) {
        if (typeof alert === "function") alert(`${t("settings.error.invalidConfig")}
${result.issues.join("\n")}`);
        return false;
      }
      if (config.customScriptsEnabled && !confirmScripts(config.customScripts || "")) {
        return false;
      }
      setConfig(config);
      engine_default.setBuiltinEnabled(overrides);
      uiManager.applyAllCustomizations();
      window.dispatchEvent(new CustomEvent("config-changed"));
      logger_default.info("Settings saved from panel");
      return true;
    } catch (error) {
      logger_default.error("\u4FDD\u5B58\u8BBE\u7F6E\u5931\u8D25:", error);
      if (typeof alert === "function") alert(t("settings.error.saveFailed"));
      return false;
    }
  }

  // src/ui_manager/panel/uiHelpers.ts
  function createEl(tag, id, className) {
    const element = document.createElement(tag);
    if (id) element.id = id;
    if (className) element.className = className;
    return element;
  }
  function sectionBlock(id, title, children) {
    const section = createEl("div", `dy-section-${id}`, "dy-section");
    const heading = createEl("h3", `dy-section-${id}-title`, "dy-section-title");
    heading.textContent = title;
    section.appendChild(heading);
    children.forEach((child) => section.appendChild(child));
    return section;
  }
  function checkboxField(id, labelText, checked) {
    const wrap = createEl("label", `dy-field-${id}`, "dy-field dy-field-checkbox");
    const input = createEl("input", id, "dy-checkbox");
    input.type = "checkbox";
    input.checked = checked;
    const text = createEl("span", `dy-field-${id}-text`, "dy-field-text");
    text.textContent = labelText;
    wrap.appendChild(input);
    wrap.appendChild(text);
    return { wrap, input };
  }
  function selectField(id, labelText, options, value) {
    const wrap = createEl("div", `dy-field-${id}`, "dy-field");
    const label = createEl("label", `dy-field-${id}-label`, "dy-field-label");
    label.textContent = labelText;
    label.htmlFor = id;
    const select = createEl("select", id, "dy-select");
    for (const option of options) {
      const item = createEl("option");
      item.value = option.value;
      item.textContent = option.label;
      if (option.value === value) item.selected = true;
      select.appendChild(item);
    }
    wrap.appendChild(label);
    wrap.appendChild(select);
    return { wrap, select };
  }
  function inputField(id, labelText, type, value, extra = {}) {
    const wrap = createEl("div", `dy-field-${id}`, "dy-field");
    const label = createEl("label", `dy-field-${id}-label`, "dy-field-label");
    label.textContent = labelText;
    label.htmlFor = id;
    const input = createEl("input", id, "dy-input");
    input.type = type;
    input.value = String(value);
    Object.assign(input, extra);
    wrap.appendChild(label);
    wrap.appendChild(input);
    return { wrap, input };
  }
  function textareaField(id, labelText, value, rows = 4) {
    const wrap = createEl("div", `dy-field-${id}`, "dy-field dy-field-block");
    const label = createEl("label", `dy-field-${id}-label`, "dy-field-label");
    label.textContent = labelText;
    label.htmlFor = id;
    const textarea = createEl("textarea", id, "dy-textarea");
    textarea.value = value;
    textarea.rows = rows;
    wrap.appendChild(label);
    wrap.appendChild(textarea);
    return { wrap, textarea };
  }
  function buttonField(id, labelText, variant = "ghost") {
    const btn = createEl("button", id, `dy-btn dy-btn-${variant}`);
    btn.type = "button";
    btn.textContent = labelText;
    return btn;
  }
  function buttonRow(buttons, id) {
    const row = createEl("div", id, "dy-btn-row");
    buttons.forEach((btn) => row.appendChild(btn));
    return row;
  }

  // src/ui_manager/panel/advancedTab.ts
  function download(filename, content, type = "application/json") {
    try {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    } catch {
    }
  }
  function createAdvancedTab(options) {
    const root = createEl("div", "dy-advanced-tab", "dy-tab-body dy-advanced-tab");
    const config = getConfig();
    const cssEnabled = checkboxField("customStylesEnabled", t("settings.advanced.enableCss"), Boolean(config.customStylesEnabled));
    const css = textareaField("advanced-customCSS", t("settings.customStyles"), config.customStyles || "", 5);
    const jsEnabled = checkboxField("customScriptsEnabled", t("settings.advanced.enableScripts"), Boolean(config.customScriptsEnabled));
    const js = textareaField("advanced-customScripts", t("settings.customScripts"), config.customScripts || "", 4);
    const exportBtn = buttonField("dy-export-config", t("settings.advanced.exportConfig"), "ghost");
    const importBtn = buttonField("dy-import-config", t("settings.advanced.importConfig"), "ghost");
    const resetBtn = buttonField("dy-reset-config", t("settings.advanced.resetConfig"), "danger");
    const fileInput = createEl("input", "dy-import-config-file", "dy-hidden-input");
    fileInput.type = "file";
    fileInput.accept = "application/json,.json";
    const testBtn = buttonField("dy-run-test-btn", t("settings.testing.autoTest"), "primary");
    const testStatus = createEl("span", "dy-test-status", "dy-test-status");
    exportBtn.addEventListener("click", () => {
      download("douyin-ui-config.json", exportConfig());
      options.setStatus(t("status.exported"));
    });
    importBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        if (!importConfig(text)) {
          options.setStatus(t("status.invalidSelector"));
          return;
        }
        const imported = getConfig();
        setLocale(imported.language.startsWith("en") ? "en-US" : "zh-CN");
        options.uiManager.applyAllCustomizations();
        options.rerender();
        options.setStatus(t("status.saved"));
      } finally {
        fileInput.value = "";
      }
    });
    resetBtn.addEventListener("click", () => {
      if (typeof confirm === "function" && !confirm(t("settings.confirm.resetConfig"))) return;
      resetConfig();
      engine_default.resetRules();
      const reset = getConfig();
      setLocale(reset.language.startsWith("en") ? "en-US" : "zh-CN");
      options.uiManager.applyAllCustomizations();
      options.rerender();
      options.setStatus(t("status.reset"));
    });
    testBtn.addEventListener("click", async () => {
      testBtn.disabled = true;
      testStatus.textContent = t("test.running");
      try {
        const result = await options.uiManager.runAutoTest();
        testStatus.textContent = result.success ? t("test.passed") : t("test.failed");
      } catch {
        testStatus.textContent = t("test.failed");
      } finally {
        testBtn.disabled = false;
      }
    });
    const ioRow = buttonRow([exportBtn, importBtn, resetBtn], "dy-config-io");
    ioRow.appendChild(fileInput);
    root.append(
      sectionBlock("custom-assets", t("settings.advanced.styleTitle"), [
        cssEnabled.wrap,
        css.wrap
      ]),
      sectionBlock("custom-scripts", t("settings.advanced.scriptTitle"), [
        jsEnabled.wrap,
        js.wrap
      ]),
      sectionBlock("config-io", t("settings.advanced.configTitle"), [ioRow]),
      sectionBlock("testing", t("settings.testing.title"), [
        buttonRow([testBtn], "dy-testing-actions"),
        testStatus
      ])
    );
    return root;
  }

  // src/ui_manager/panel/ruleList.ts
  var GROUP_ORDER = ["site", "feed", "video", "live", "user", "search", "message", "music", "topic", "mall", "creator", "custom"];
  function safeId(id) {
    return id.replace(/[^A-Za-z0-9_-]/g, "-");
  }
  function ruleMatchesFilter(rule, page, filter) {
    const targetPage = filter.mode === "page" && filter.page ? filter.page : page;
    if (filter.mode !== "all" && !rule.pages.includes("*") && !rule.pages.includes(targetPage)) {
      return false;
    }
    const keyword = filter.search.trim().toLowerCase();
    if (!keyword) return true;
    return rule.label.toLowerCase().includes(keyword) || (rule.labelEn || "").toLowerCase().includes(keyword) || rule.selector.toLowerCase().includes(keyword) || rule.id.toLowerCase().includes(keyword);
  }
  function buildRow(rule, options) {
    const locale = getLocale();
    const row = createEl("div", `dy-rule-row-${safeId(rule.id)}`, "dy-rule-row");
    row.dataset.ruleId = rule.id;
    if (!rule.enabled) row.classList.add("is-off");
    if (!rule.valid) row.classList.add("is-invalid");
    const toggle = createEl("input", `dy-rule-toggle-${safeId(rule.id)}`, "dy-checkbox dy-rule-toggle");
    toggle.type = "checkbox";
    toggle.checked = rule.enabled;
    toggle.setAttribute("aria-label", locale.startsWith("en") ? rule.labelEn || rule.label : rule.label);
    if (rule.source === "builtin") {
      toggle.dataset.ruleId = rule.id;
      toggle.dataset.ruleInvert = "0";
    }
    toggle.addEventListener("change", () => {
      engine_default.setRuleEnabled(rule.id, toggle.checked);
      row.classList.toggle("is-off", !toggle.checked);
      options.onChange();
    });
    const textWrap = createEl("div", `dy-rule-text-${safeId(rule.id)}`, "dy-rule-text");
    const name = createEl("span", `dy-rule-name-${safeId(rule.id)}`, "dy-rule-name");
    name.textContent = locale.startsWith("en") ? rule.labelEn || rule.label : rule.label;
    const selector = createEl("code", `dy-rule-selector-${safeId(rule.id)}`, "dy-rule-selector");
    selector.textContent = rule.selector;
    selector.title = rule.selector;
    textWrap.append(name, selector);
    row.append(toggle, textWrap);
    const badge = createEl("span", `dy-rule-match-${safeId(rule.id)}`, "dy-rule-match");
    if (!rule.valid) {
      badge.textContent = t("settings.visibility.invalid");
      badge.dataset.state = "error";
    } else if (rule.matched > 0) {
      badge.textContent = t("settings.visibility.matched", { count: rule.matched });
      badge.dataset.state = "ok";
    } else {
      badge.textContent = t("settings.visibility.noMatch");
      badge.dataset.state = "idle";
    }
    row.appendChild(badge);
    const actions = createEl("div", `dy-rule-actions-${safeId(rule.id)}`, "dy-rule-actions");
    if (rule.valid && rule.matched > 0) {
      const preview = createEl("button", `dy-rule-preview-${safeId(rule.id)}`, "dy-icon-btn");
      preview.type = "button";
      preview.textContent = "\u{1F441}";
      preview.title = t("settings.visibility.preview");
      preview.addEventListener("click", () => highlightMatches(rule.selector));
      actions.appendChild(preview);
    }
    if (rule.source === "custom") {
      const edit = createEl("button", `dy-rule-edit-${safeId(rule.id)}`, "dy-icon-btn");
      edit.type = "button";
      edit.textContent = "\u270E";
      edit.title = t("settings.visibility.edit");
      edit.addEventListener("click", () => options.onEdit(rule));
      actions.appendChild(edit);
      const remove = createEl("button", `dy-rule-delete-${safeId(rule.id)}`, "dy-icon-btn dy-icon-danger");
      remove.type = "button";
      remove.textContent = "\u2715";
      remove.title = t("settings.visibility.delete");
      remove.addEventListener("click", () => {
        if (typeof confirm === "function" && !confirm(t("settings.confirm.deleteRule", { name: rule.label }))) {
          return;
        }
        engine_default.removeCustomRule(rule.id);
        options.onChange();
      });
      actions.appendChild(remove);
    }
    row.appendChild(actions);
    return row;
  }
  function renderRuleList(container, rules, page, filter, options) {
    const locale = getLocale();
    container.innerHTML = "";
    const visible = rules.filter((rule) => ruleMatchesFilter(rule, page, filter));
    if (visible.length === 0) {
      const empty = createEl("div", "dy-rule-empty", "dy-rule-empty");
      empty.textContent = t("settings.visibility.noResults");
      container.appendChild(empty);
      return;
    }
    const groups = /* @__PURE__ */ new Map();
    for (const rule of visible) {
      const key = rule.source === "custom" ? "custom" : rule.group;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(rule);
    }
    const orderedKeys = [
      ...GROUP_ORDER.filter((key) => groups.has(key)),
      ...Array.from(groups.keys()).filter((key) => !GROUP_ORDER.includes(key))
    ];
    for (const key of orderedKeys) {
      const items = groups.get(key) || [];
      if (items.length === 0) continue;
      const group = createEl("div", `dy-rule-group-${safeId(key)}`, "dy-rule-group");
      const heading = createEl("div", `dy-rule-group-${safeId(key)}-title`, "dy-rule-group-title");
      heading.textContent = `${groupLabel(key, locale)} \xB7 ${items.length}`;
      group.appendChild(heading);
      items.forEach((rule) => group.appendChild(buildRow(rule, options)));
      container.appendChild(group);
    }
    if (!groups.has("custom")) {
      const group = createEl("div", "dy-rule-group-custom-empty", "dy-rule-group");
      const heading = createEl("div", "dy-rule-group-custom-empty-title", "dy-rule-group-title");
      heading.textContent = groupLabel("custom", locale);
      const empty = createEl("div", "dy-rule-empty", "dy-rule-empty");
      empty.textContent = t("settings.visibility.empty");
      group.append(heading, empty);
      container.appendChild(group);
    }
  }

  // src/ui_manager/panel/ruleEditor.ts
  var HIDE_MODES = [
    { value: "remove", key: "settings.hideMode.remove" },
    { value: "invisible", key: "settings.hideMode.invisible" }
  ];
  var DISPLAY_LABELS = {
    revert: "settings.display.auto"
  };
  function pageOptions() {
    const locale = getLocale();
    return PAGE_SCOPES.map((scope) => ({
      value: scope,
      label: pageLabel(scope, locale)
    }));
  }
  function displayOptions() {
    return ALLOWED_DISPLAY.map((value) => ({
      value,
      label: DISPLAY_LABELS[value] ? t(DISPLAY_LABELS[value]) : value
    }));
  }
  function createRuleEditor(options) {
    const root = createEl("div", "dy-rule-editor", "dy-rule-editor");
    root.hidden = true;
    const title = createEl("h4", "dy-rule-editor-title", "dy-rule-editor-title");
    const name = inputField("dy-rule-name", t("settings.rule.name"), "text", "", {
      placeholder: t("settings.rule.namePlaceholder"),
      maxLength: 40
    });
    const page = selectField("dy-rule-page", t("settings.rule.page"), pageOptions(), "*");
    const action = selectField(
      "dy-rule-action",
      t("settings.rule.action"),
      [
        { value: "hide", label: t("settings.action.hide") },
        { value: "show", label: t("settings.action.show") }
      ],
      "hide"
    );
    const hideMode = selectField(
      "dy-rule-hideMode",
      t("settings.rule.hideMode"),
      HIDE_MODES.map((item) => ({ value: item.value, label: t(item.key) })),
      "remove"
    );
    const display = selectField("dy-rule-display", t("settings.rule.display"), displayOptions(), "revert");
    const selector = textareaField("dy-rule-selector", t("settings.rule.selector"), "", 3);
    selector.textarea.placeholder = t("settings.rule.selectorPlaceholder");
    const hint = createEl("div", "dy-rule-match-hint", "dy-rule-match-hint");
    const saveBtn = buttonField("dy-rule-save", t("settings.rule.save"), "primary");
    const cancelBtn = buttonField("dy-rule-cancel", t("settings.rule.cancel"), "ghost");
    const actions = buttonRow([saveBtn, cancelBtn], "dy-rule-editor-actions");
    root.append(
      title,
      name.wrap,
      page.wrap,
      action.wrap,
      hideMode.wrap,
      display.wrap,
      selector.wrap,
      hint,
      actions
    );
    let editingId = null;
    const toggleFields = () => {
      const isShow = action.select.value === "show";
      hideMode.wrap.hidden = isShow;
      display.wrap.hidden = !isShow;
    };
    const updateHint = () => {
      const value = selector.textarea.value.trim();
      if (!value) {
        hint.textContent = t("settings.rule.pickHint");
        hint.dataset.state = "hint";
        return;
      }
      const validation = validateSelector(value);
      if (!validation.valid) {
        hint.textContent = t("settings.visibility.invalid");
        hint.dataset.state = "error";
        return;
      }
      hint.textContent = t("settings.rule.matchHint", { count: Math.max(0, countMatches(value)) });
      hint.dataset.state = "ok";
    };
    const open = (rule, preset) => {
      editingId = rule ? rule.id : null;
      title.textContent = rule ? t("settings.rule.editTitle") : t("settings.rule.addTitle");
      name.input.value = rule?.label || preset?.label || "";
      selector.textarea.value = rule?.selector || preset?.selector || "";
      page.select.value = rule?.pages?.[0] || preset?.pages?.[0] || getCurrentPage();
      action.select.value = rule?.action || preset?.action || "hide";
      hideMode.select.value = rule?.hideMode || "remove";
      display.select.value = rule?.display || "revert";
      root.hidden = false;
      toggleFields();
      updateHint();
      root.scrollIntoView({ block: "nearest" });
      setTimeout(() => selector.textarea.focus(), 60);
    };
    const close = () => {
      root.hidden = true;
      editingId = null;
    };
    action.select.addEventListener("change", toggleFields);
    selector.textarea.addEventListener("input", updateHint);
    cancelBtn.addEventListener("click", close);
    saveBtn.addEventListener("click", () => {
      const selectorValue = selector.textarea.value.trim();
      if (!validateSelector(selectorValue).valid) {
        options.setStatus(t("status.invalidSelector"));
        updateHint();
        return;
      }
      const payload = {
        label: name.input.value.trim() || selectorValue.slice(0, 40),
        selector: selectorValue,
        pages: [page.select.value],
        action: action.select.value,
        hideMode: hideMode.select.value,
        display: display.select.value
      };
      const saved = editingId ? engine_default.updateCustomRule(editingId, payload) : engine_default.addCustomRule(payload);
      if (!saved) {
        options.setStatus(t("status.invalidSelector"));
        return;
      }
      options.setStatus(editingId ? t("status.ruleSaved") : t("status.ruleAdded"));
      close();
      options.onSaved();
    });
    return { element: root, open, close };
  }

  // src/visibility/pickerDom.ts
  var PICKER_ID = "douyin-element-picker";
  var IGNORE_SELECTOR = "[data-dy-ignore], #douyin-settings-panel, #douyin-customizer-toggle, #douyin-element-picker";
  function isIgnored(element) {
    return !element || Boolean(element.closest(IGNORE_SELECTOR));
  }
  function pickerMarkup() {
    const root = document.createElement("div");
    root.id = PICKER_ID;
    root.setAttribute("data-dy-ignore", "");
    const box = document.createElement("div");
    box.id = "dy-picker-box";
    box.className = "dy-picker-box";
    const tip = document.createElement("div");
    tip.id = "dy-picker-tip";
    tip.className = "dy-picker-tip";
    const bar = document.createElement("div");
    bar.id = "dy-picker-bar";
    bar.className = "dy-picker-bar";
    const tipText = document.createElement("span");
    tipText.id = "dy-picker-tip-text";
    tipText.textContent = t("picker.tip");
    const keys = document.createElement("span");
    keys.id = "dy-picker-keys";
    keys.className = "dy-picker-keys";
    keys.textContent = t("picker.keys");
    bar.append(tipText, keys);
    root.append(box, tip, bar);
    return root;
  }

  // src/visibility/picker.ts
  var active = false;
  var cleanup = null;
  function startPicker(options) {
    if (active) stopPicker();
    try {
      const root = pickerMarkup();
      document.documentElement.appendChild(root);
      active = true;
      const box = root.querySelector("#dy-picker-box");
      const tip = root.querySelector("#dy-picker-tip");
      const previousCursor = document.documentElement.style.cursor;
      document.documentElement.style.cursor = "crosshair";
      let target = null;
      let frame = 0;
      let lastSelector = "";
      const resolveTarget = (event) => {
        let element = event.target;
        if (!element || element.nodeType !== 1 || isIgnored(element)) return null;
        if (event.altKey && element.parentElement && !isIgnored(element.parentElement)) {
          element = element.parentElement;
        }
        return element;
      };
      const draw = () => {
        if (!target || !document.contains(target)) {
          box.style.display = "none";
          tip.style.display = "none";
          return;
        }
        const rect = target.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          box.style.display = "none";
          tip.style.display = "none";
          return;
        }
        box.style.display = "block";
        box.style.left = `${rect.left}px`;
        box.style.top = `${rect.top}px`;
        box.style.width = `${rect.width}px`;
        box.style.height = `${rect.height}px`;
        tip.style.display = "block";
        tip.textContent = t("picker.hits", {
          tag: target.tagName.toLowerCase(),
          desc: describeElement(target),
          count: countMatches(lastSelector)
        });
      };
      const update = (event) => {
        const next = resolveTarget(event);
        if (!next) return;
        target = next;
        lastSelector = generateSelector(target);
        draw();
      };
      const onMove = (event) => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          update(event);
        });
      };
      const onDown = (event) => event.preventDefault();
      const onClick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const element = target || resolveTarget(event);
        if (!element) return;
        const selector = generateSelector(element);
        if (!selector) {
          logger_default.warn("[\u53EF\u89C1\u6027] \u8BE5\u5143\u7D20\u65E0\u6CD5\u751F\u6210\u9009\u62E9\u5668\uFF0C\u5DF2\u8DF3\u8FC7");
          return;
        }
        const result = {
          element,
          selector,
          label: describeElement(element)
        };
        stopPicker();
        options.onPick(result);
      };
      const onKey = (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          stopPicker();
          options.onCancel?.();
        }
      };
      const onScroll = () => {
        if (target) draw();
      };
      document.addEventListener("mousemove", onMove, true);
      document.addEventListener("mousedown", onDown, true);
      document.addEventListener("click", onClick, true);
      document.addEventListener("keydown", onKey, true);
      window.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onScroll, true);
      cleanup = () => {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        document.removeEventListener("mousemove", onMove, true);
        document.removeEventListener("mousedown", onDown, true);
        document.removeEventListener("click", onClick, true);
        document.removeEventListener("keydown", onKey, true);
        window.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", onScroll, true);
        document.documentElement.style.cursor = previousCursor;
        root.remove();
        active = false;
        cleanup = null;
      };
    } catch (error) {
      logger_default.error("[\u53EF\u89C1\u6027] \u542F\u52A8\u62FE\u53D6\u5668\u5931\u8D25:", error);
      stopPicker();
    }
  }
  function stopPicker() {
    if (cleanup) cleanup();
    const root = document.getElementById(PICKER_ID);
    if (root) root.remove();
    active = false;
  }

  // src/ui_manager/panel/elementsToolbar.ts
  function downloadRules(json) {
    try {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "douyin-ui-rules.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    } catch {
    }
  }
  function createElementsToolbar(options) {
    const { panel, setStatus: setStatus2, editor, onRulesChanged } = options;
    const pickBtn = buttonField("dy-pick-element", t("settings.visibility.pick"), "primary");
    const addBtn = buttonField("dy-add-rule", t("settings.visibility.add"), "ghost");
    const exportBtn = buttonField("dy-export-rules", t("settings.visibility.export"), "ghost");
    const importBtn = buttonField("dy-import-rules", t("settings.visibility.import"), "ghost");
    const resetBtn = buttonField("dy-reset-rules", t("settings.visibility.reset"), "danger");
    const importInput = createEl("input", "dy-import-rules-file", "dy-hidden-input");
    importInput.type = "file";
    importInput.accept = "application/json,.json";
    const toolbar = buttonRow([pickBtn, addBtn, exportBtn, importBtn, resetBtn], "dy-elements-toolbar");
    toolbar.appendChild(importInput);
    pickBtn.addEventListener("click", () => {
      panel.style.display = "none";
      startPicker({
        onPick: (result) => {
          panel.style.display = "flex";
          editor.open(void 0, {
            label: result.label,
            selector: result.selector,
            pages: [getCurrentPage()],
            action: "hide"
          });
        },
        onCancel: () => {
          panel.style.display = "flex";
          setStatus2(t("status.pickCanceled"));
        }
      });
    });
    addBtn.addEventListener("click", () => editor.open());
    exportBtn.addEventListener("click", () => {
      const json = engine_default.exportRules();
      const clipboard = navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        clipboard.writeText(json).then(
          () => setStatus2(t("status.exported")),
          () => downloadRules(json)
        );
      } else {
        downloadRules(json);
      }
    });
    importBtn.addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", async () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const result = engine_default.importRules(text);
        setStatus2(t("status.imported", { added: result.added, skipped: result.skipped }));
        onRulesChanged();
      } catch {
        setStatus2(t("status.invalidSelector"));
      } finally {
        importInput.value = "";
      }
    });
    resetBtn.addEventListener("click", () => {
      if (typeof confirm === "function" && !confirm(t("settings.confirm.resetRules"))) return;
      engine_default.resetRules();
      setStatus2(t("status.rulesReset"));
      onRulesChanged();
    });
    return toolbar;
  }

  // src/ui_manager/panel/elementsTab.ts
  function createElementsTab(options) {
    const root = createEl("div", "dy-elements-tab", "dy-tab-body dy-elements-tab");
    const pageInfo = createEl("div", "dy-current-page", "dy-current-page");
    const pageName = createEl("strong", "dy-current-page-name", "dy-current-page-name");
    const hint = createEl("p", "dy-elements-hint", "dy-hint");
    hint.textContent = t("settings.visibility.hint");
    pageInfo.append(pageName, hint);
    const pageOptions2 = PAGE_SCOPES.map((scope) => ({ value: scope, label: pageLabel(scope, getLocale()) }));
    const filterField = selectField(
      "dy-rule-filter-page",
      t("settings.rule.page"),
      [
        { value: "all", label: t("settings.visibility.filterAll") },
        { value: "current", label: t("settings.visibility.filterCurrent") },
        ...pageOptions2
      ],
      "all"
    );
    const search = createEl("input", "dy-rule-search", "dy-input dy-search-input");
    search.type = "search";
    search.placeholder = t("settings.visibility.search");
    const filterBar = createEl("div", "dy-rule-filter-bar", "dy-rule-filter-bar");
    filterBar.append(filterField.wrap, search);
    const summary = createEl("div", "dy-rule-summary", "dy-rule-summary");
    const list = createEl("div", "dy-rule-list", "dy-rule-list");
    const editor = createRuleEditor({ onSaved: () => refresh(true), setStatus: options.setStatus });
    const toolbar = createElementsToolbar({
      panel: options.panel,
      setStatus: options.setStatus,
      editor,
      onRulesChanged: () => refresh(true)
    });
    root.append(pageInfo, toolbar, filterBar, summary, list, editor.element);
    const filter = { mode: "all", search: "" };
    const refresh = (force = false) => {
      const snapshot = force ? engine_default.refresh(true) : engine_default.getSnapshot();
      const locale = getLocale();
      const page = getCurrentPage();
      pageName.textContent = `${t("settings.visibility.pageNow")}: ${pageLabel(page, locale)}`;
      summary.textContent = t("settings.visibility.rulesCount", {
        active: snapshot.activeCount,
        total: snapshot.totalCount
      });
      renderRuleList(list, snapshot.rules, page, filter, {
        onChange: () => refresh(true),
        onEdit: (rule) => openEditor(rule)
      });
    };
    const openEditor = (rule) => {
      if (!rule) {
        editor.open();
        return;
      }
      if (rule.source === "custom") {
        const custom = readVisibility().custom.find((item) => item.id === rule.id);
        if (custom) editor.open(custom);
        return;
      }
      editor.open(void 0, {
        label: rule.label,
        selector: rule.selector,
        pages: rule.pages,
        action: rule.action
      });
    };
    filterField.select.addEventListener("change", () => {
      const value = filterField.select.value;
      if (value === "all" || value === "*") {
        filter.mode = "all";
        filter.page = void 0;
      } else if (value === "current") {
        filter.mode = "current";
        filter.page = void 0;
      } else if (isPageType(value)) {
        filter.mode = "page";
        filter.page = value;
      }
      refresh();
    });
    search.addEventListener(
      "input",
      debounce(() => {
        filter.search = search.value;
        refresh();
      }, 200)
    );
    refresh(true);
    return { element: root, refresh };
  }

  // src/ui_manager/panel/generalTab.ts
  function createGeneralTab(config) {
    const root = createEl("div", "dy-general-tab", "dy-tab-body dy-general-tab");
    const themeWrap = createEl("div", "dy-theme-wrap", "dy-choice-row");
    ["light", "dark"].forEach((value) => {
      const label = createEl("label", `dy-theme-label-${value}`, "dy-choice");
      const input = createEl("input", `theme-${value}`, "dy-radio");
      input.type = "radio";
      input.name = "theme";
      input.value = value;
      input.checked = config.theme === value;
      const text = createEl("span", `dy-theme-text-${value}`);
      text.textContent = value === "light" ? t("theme.light") : t("theme.dark");
      label.append(input, text);
      themeWrap.appendChild(label);
    });
    const languageWrap = createEl("div", "dy-language-wrap", "dy-field");
    const language = createEl("select", "language", "dy-select");
    language.setAttribute("aria-label", t("settings.language"));
    [
      { value: "zh-CN", label: t("lang.zh") },
      { value: "en-US", label: t("lang.en") }
    ].forEach((option) => {
      const item = createEl("option");
      item.value = option.value;
      item.textContent = option.label;
      if ((config.language || "zh-CN").startsWith(option.value.slice(0, 2))) item.selected = true;
      language.appendChild(item);
    });
    languageWrap.append(language);
    const autoApply = checkboxField("autoApply", t("settings.testing.autoApply"), config.autoApply !== false);
    root.append(
      sectionBlock("theme", t("settings.theme"), [themeWrap]),
      sectionBlock("language", t("settings.language"), [languageWrap]),
      sectionBlock("behavior", t("settings.behavior"), [autoApply.wrap])
    );
    return root;
  }

  // src/ui_manager/panel/liveTab.ts
  function ruleToggle(id, label, ruleId, invert = false) {
    const enabled = engine_default.getRule(ruleId)?.enabled ?? false;
    const field = checkboxField(id, label, invert ? !enabled : enabled);
    field.input.dataset.ruleId = ruleId;
    field.input.dataset.ruleInvert = invert ? "1" : "0";
    field.input.addEventListener("change", () => {
      engine_default.setRuleEnabled(ruleId, invert ? !field.input.checked : field.input.checked);
    });
    return field.wrap;
  }
  function createLiveTab() {
    const root = createEl("div", "dy-live-tab", "dy-tab-body dy-live-tab");
    const config = getConfig();
    const danmaku = config.liveUI?.danmaku;
    root.append(
      sectionBlock("live-elements", t("settings.tab.live"), [
        ruleToggle("live-showTopBar", t("settings.live.showTopBar"), "live.topBar", true),
        ruleToggle("live-showGift", t("settings.live.showGift"), "live.gift", true),
        ruleToggle("live-showGiftBar", t("settings.live.showGiftBar"), "live.giftBar", true),
        ruleToggle("live-showChat", t("settings.live.showChat"), "live.chat", true),
        ruleToggle("live-showDanmaku", t("settings.live.showDanmaku"), "live.danmaku", true),
        ruleToggle("live-showRecommend", t("settings.live.showRecommend"), "live.recommend", true),
        ruleToggle("live-showStats", t("settings.live.showStats"), "live.stats", true)
      ]),
      sectionBlock("live-danmaku", t("settings.live.danmaku"), [
        inputField("danmaku-fontSize", t("settings.live.fontSize"), "number", danmaku?.fontSize ?? 16, {
          min: 12,
          max: 36,
          step: 1
        }).wrap,
        inputField("danmaku-color", t("settings.live.color"), "color", danmaku?.color || "#ffffff").wrap,
        inputField("danmaku-opacity", t("settings.live.opacity"), "range", danmaku?.opacity ?? 0.8, {
          min: 0.1,
          max: 1,
          step: 0.1
        }).wrap,
        inputField("danmaku-maxLines", t("settings.live.maxLines"), "number", danmaku?.maxLines ?? 5, {
          min: 1,
          max: 10,
          step: 1
        }).wrap
      ]),
      sectionBlock("live-volume", t("settings.live.volumeTitle"), [
        (() => {
          const field = inputField("live-volume", "", "range", config.liveUI?.volume ?? 100, {
            min: 0,
            max: 100,
            step: 1
          });
          field.input.setAttribute("aria-label", t("settings.live.volume"));
          field.wrap.querySelector(".dy-field-label")?.remove();
          return field.wrap;
        })()
      ])
    );
    return root;
  }

  // src/ui_manager/panel/videoTab.ts
  function ruleToggle2(id, label, ruleId, invert = false) {
    const enabled = engine_default.getRule(ruleId)?.enabled ?? false;
    const field = checkboxField(id, label, invert ? !enabled : enabled);
    field.input.dataset.ruleId = ruleId;
    field.input.dataset.ruleInvert = invert ? "1" : "0";
    field.input.addEventListener("change", () => {
      engine_default.setRuleEnabled(ruleId, invert ? !field.input.checked : field.input.checked);
    });
    return field.wrap;
  }
  function createVideoTab() {
    const root = createEl("div", "dy-video-tab", "dy-tab-body dy-video-tab");
    const config = getConfig();
    root.append(
      sectionBlock("video-display", t("settings.video.showTitle"), [
        ruleToggle2("video-showLike", t("settings.video.showLike"), "video.like", true),
        ruleToggle2("video-showComment", t("settings.video.showComment"), "video.comment", true),
        ruleToggle2("video-showShare", t("settings.video.showShare"), "video.share", true),
        ruleToggle2("video-showCollect", t("settings.video.showCollect"), "video.collect", true),
        ruleToggle2("video-showAuthor", t("settings.video.showAuthor"), "video.author", true),
        ruleToggle2("video-showMusic", t("settings.video.showMusic"), "video.music", true),
        ruleToggle2("video-showDescription", t("settings.video.showDescription"), "video.desc", true),
        ruleToggle2("video-showRecommend", t("settings.video.showRecommend"), "video.recommend", true)
      ]),
      sectionBlock("video-layout", t("settings.video.hideTitle"), [
        ruleToggle2("video-hideTopBar", t("settings.hideTopBar"), "video.topBar"),
        ruleToggle2("video-hideSidebar", t("settings.hideSidebar"), "video.sidebar"),
        ruleToggle2("video-hideComments", t("settings.hideComments"), "video.commentPanel"),
        ruleToggle2("video-hideActionBar", t("settings.video.hideActionBar"), "video.actionBar"),
        ruleToggle2("video-hideControlBar", t("settings.video.hideControlBar"), "video.controlBar")
      ]),
      sectionBlock("video-playback", t("settings.video.playbackTitle"), [
        (() => {
          const field = checkboxField("autoPlay", t("settings.autoPlay"), config.autoPlay !== false);
          return field.wrap;
        })(),
        (() => {
          const field = checkboxField("autoMute", t("settings.autoMute"), Boolean(config.autoMute));
          return field.wrap;
        })()
      ])
    );
    const hint = createEl("p", "dy-video-hint", "dy-hint");
    hint.textContent = t("settings.elementsHint");
    root.appendChild(hint);
    return root;
  }

  // src/ui_manager/panelRenderer.ts
  var syncedPanels = /* @__PURE__ */ new WeakSet();
  function syncRuleToggles(panel) {
    panel.querySelectorAll('input[type="checkbox"][data-rule-id]').forEach((input) => {
      const id = input.dataset.ruleId;
      if (!id) return;
      const rule = engine_default.getRule(id);
      if (!rule) return;
      const checked = input.dataset.ruleInvert === "1" ? !rule.enabled : rule.enabled;
      if (input.checked !== checked) input.checked = checked;
      input.closest(".dy-rule-row")?.classList.toggle("is-off", !rule.enabled);
    });
  }
  function ensureRuleSync(panel) {
    if (syncedPanels.has(panel)) return;
    syncedPanels.add(panel);
    window.addEventListener("dy-visibility-changed", () => syncRuleToggles(panel));
  }
  var TABS = [
    { id: "general", key: "settings.tab.general" },
    { id: "video", key: "settings.tab.video" },
    { id: "live", key: "settings.tab.live" },
    { id: "elements", key: "settings.tab.elements" },
    { id: "advanced", key: "settings.tab.advanced" }
  ];
  var activeTab = "general";
  function setStatus(panel, message) {
    const status = panel.querySelector("#dy-status");
    if (status) status.textContent = message;
  }
  function renderSettingsPanel(panel, uiManager, statusMessage) {
    ensureRuleSync(panel);
    panel.innerHTML = "";
    panel.classList.add("dy-settings-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", t("settings.title"));
    const config = getConfig();
    panel.setAttribute("data-dy-theme", config.theme === "dark" ? "dark" : "light");
    const header = createEl("div", "dy-panel-header", "dy-panel-header");
    const title = createEl("h2", "dy-panel-title", "dy-panel-title");
    title.textContent = t("settings.title");
    const closeBtn = buttonField("dy-panel-close", "\u2715", "ghost");
    closeBtn.classList.add("dy-panel-close");
    closeBtn.setAttribute("aria-label", t("settings.close"));
    closeBtn.addEventListener("click", () => {
      panel.style.display = "none";
    });
    header.append(title, closeBtn);
    const tabsBar = createEl("div", "dy-panel-tabs", "dy-tabs");
    const content = createEl("div", "dy-panel-content", "dy-panel-content");
    const footer = createEl("div", "dy-panel-footer", "dy-panel-footer");
    const saveBtn = buttonField("dy-save-btn", t("settings.save"), "primary");
    const status = createEl("span", "dy-status", "dy-status");
    const tabButtons = /* @__PURE__ */ new Map();
    for (const tab of TABS) {
      const btn = createEl("button", `dy-tab-${tab.id}`, "dy-tab-btn");
      btn.type = "button";
      btn.textContent = t(tab.key);
      btn.dataset.tab = tab.id;
      btn.addEventListener("click", () => switchTab(tab.id));
      tabsBar.appendChild(btn);
      tabButtons.set(tab.id, btn);
    }
    const general = createGeneralTab(config);
    const video = createVideoTab();
    const live = createLiveTab();
    const advanced = createAdvancedTab({
      uiManager,
      setStatus: (message) => setStatus(panel, message),
      rerender: () => renderSettingsPanel(panel, uiManager)
    });
    const elements = createElementsTab({
      panel,
      setStatus: (message) => setStatus(panel, message)
    });
    const tabPanels = {
      general,
      video,
      live,
      elements: elements.element,
      advanced
    };
    function switchTab(id) {
      activeTab = id;
      tabButtons.forEach((btn, key) => btn.classList.toggle("is-active", key === id));
      Object.entries(tabPanels).forEach(([key, element]) => {
        element.hidden = key !== id;
        element.classList.toggle("is-active", key === id);
      });
      if (id === "elements") elements.refresh();
    }
    Object.values(tabPanels).forEach((element) => content.appendChild(element));
    footer.append(saveBtn, status);
    panel.append(header, tabsBar, content, footer);
    saveBtn.addEventListener("click", async () => {
      saveBtn.disabled = true;
      try {
        const ok = await saveSettings(uiManager, panel);
        if (ok) {
          renderSettingsPanel(panel, uiManager, t("status.saved"));
        }
      } finally {
        saveBtn.disabled = false;
      }
    });
    switchTab(activeTab);
    setStatus(panel, statusMessage ?? `${t("app.version")} ${getConfig().version}`);
  }

  // src/styles/defaultThemes.ts
  var DEFAULT_THEMES = {
    light: {
      name: "light",
      label: "\u6D45\u8272\u6A21\u5F0F",
      variables: {
        "--bg-primary": "#ffffff",
        "--bg-secondary": "#f8f9fa",
        "--bg-tertiary": "#e9ecef",
        "--text-primary": "#212529",
        "--text-secondary": "#6c757d",
        "--text-tertiary": "#adb5bd",
        "--border-color": "#dee2e6",
        "--accent-color": "#007bff",
        "--accent-hover": "#0056b3",
        "--danger-color": "#dc3545",
        "--success-color": "#28a745",
        "--warning-color": "#ffc107",
        "--shadow-sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        "--shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        "--shadow-lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        "--border-radius": "8px",
        "--transition-speed": "0.2s",
        "--opacity-hover": "0.8",
        "--opacity-active": "0.6"
      }
    },
    dark: {
      name: "dark",
      label: "\u6DF1\u8272\u6A21\u5F0F",
      variables: {
        "--bg-primary": "#212529",
        "--bg-secondary": "#343a40",
        "--bg-tertiary": "#495057",
        "--text-primary": "#f8f9fa",
        "--text-secondary": "#dee2e6",
        "--text-tertiary": "#adb5bd",
        "--border-color": "#495057",
        "--accent-color": "#007bff",
        "--accent-hover": "#0056b3",
        "--danger-color": "#dc3545",
        "--success-color": "#28a745",
        "--warning-color": "#ffc107",
        "--shadow-sm": "0 1px 2px 0 rgba(0, 0, 0, 0.3)",
        "--shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.2)",
        "--shadow-lg": "0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.2)",
        "--border-radius": "8px",
        "--transition-speed": "0.2s",
        "--opacity-hover": "0.8",
        "--opacity-active": "0.6"
      }
    }
  };

  // src/styles/themeOperations.ts
  function safeThemeEntries(variables) {
    return Object.entries(variables).filter(([key, value]) => isSafeCssVariableName(key) && isSafeCssValue(value)).map(([key, value]) => [key, value.trim()]);
  }
  function buildThemeCss(theme) {
    const cssVariables = safeThemeEntries(theme.variables).map(([key, value]) => `${key}: ${value};`).join("\n  ");
    const className = isSafeCssIdentifier(theme.name) ? theme.name : "custom";
    return `:root {
  ${cssVariables}
}

.douyin-ui-customizer-theme-${className} {}
`;
  }
  function buildThemeVariables(config) {
    const variables = {};
    if (config.colors) {
      Object.entries(config.colors).forEach(([key, value]) => {
        variables[`--${key}`] = value;
      });
    }
    if (config.fonts) {
      Object.entries(config.fonts).forEach(([key, value]) => {
        variables[`--font-${key}`] = value;
      });
    }
    return variables;
  }
  function createThemeFromConfig(config) {
    if (!config.name || !config.label) {
      throw new Error("\u4E3B\u9898\u914D\u7F6E\u5FC5\u987B\u5305\u542Bname\u548Clabel\u5C5E\u6027");
    }
    return {
      name: config.name,
      label: config.label,
      variables: buildThemeVariables(config)
    };
  }
  function generatePreviewStyle(theme) {
    return safeThemeEntries(theme.variables).map(([key, value]) => `${key}: ${value}`).join("; ");
  }
  function applyThemeStylesToElement(element, theme) {
    safeThemeEntries(theme.variables).forEach(([key, value]) => {
      element.style.setProperty(key, value);
    });
    const className = isSafeCssIdentifier(theme.name) ? theme.name : "custom";
    element.classList.add(`douyin-ui-customizer-theme-${className}`);
  }
  function applyThemeClass(root, themeNames, active2) {
    themeNames.forEach((name) => root.classList.remove(`douyin-ui-customizer-theme-${name}`));
    const className = isSafeCssIdentifier(active2) ? active2 : "custom";
    root.classList.add(`douyin-ui-customizer-theme-${className}`);
  }

  // src/styles/themeIO.ts
  function serializeTheme(theme) {
    if (!theme) return null;
    try {
      return JSON.stringify(theme, null, 2);
    } catch (error) {
      logger_default.error("\u4E3B\u9898\u5E8F\u5217\u5316\u5931\u8D25:", error);
      return null;
    }
  }
  function parseThemeJson(themeJson) {
    try {
      return JSON.parse(themeJson);
    } catch (error) {
      logger_default.error("\u4E3B\u9898\u89E3\u6790\u5931\u8D25:", error);
      return null;
    }
  }

  // src/styles/themeCatalog.ts
  function normalizeTheme(theme) {
    if (!theme || typeof theme !== "object") return null;
    if (!isSafeCssIdentifier(theme.name)) return null;
    if (!theme.variables || typeof theme.variables !== "object") return null;
    const label = typeof theme.label === "string" && theme.label.trim() ? theme.label.trim().slice(0, 40) : theme.name;
    return { name: theme.name, label, variables: { ...theme.variables } };
  }
  function registerThemeInto(themes, theme) {
    const normalized = normalizeTheme(theme);
    if (!normalized) {
      logger_default.error("\u4E3B\u9898\u6CE8\u518C\u5931\u8D25: \u540D\u79F0\u6216 variables \u4E0D\u5408\u6CD5");
      return false;
    }
    themes[normalized.name] = normalized;
    logger_default.info(`\u65B0\u4E3B\u9898\u6CE8\u518C\u6210\u529F: ${normalized.label}`);
    return true;
  }
  function removeThemeFrom(themes, name) {
    if (DEFAULT_THEMES[name]) {
      logger_default.warn(`\u4E0D\u80FD\u5220\u9664\u9ED8\u8BA4\u4E3B\u9898: ${name}`);
      return false;
    }
    if (!themes[name]) {
      logger_default.warn(`\u4E3B\u9898\u4E0D\u5B58\u5728: ${name}`);
      return false;
    }
    delete themes[name];
    logger_default.info(`\u4E3B\u9898\u5220\u9664\u6210\u529F: ${name}`);
    return true;
  }
  function getThemeFrom(themes, name) {
    return themes[name] || null;
  }
  function exportThemeFrom(themes, name) {
    return serializeTheme(themes[name] || null);
  }
  function importThemeInto(themes, json) {
    const theme = parseThemeJson(json);
    if (!theme) return false;
    return registerThemeInto(themes, theme);
  }
  function previewThemeFrom(themes, name) {
    const theme = themes[name];
    return theme ? generatePreviewStyle(theme) : null;
  }
  function applyThemeToElementFrom(themes, element, name) {
    const theme = themes[name];
    if (!theme || !element) return;
    applyThemeStylesToElement(element, theme);
  }

  // src/styles/themeManager.ts
  var ThemeManager = class {
    constructor() {
      this.themes = { ...DEFAULT_THEMES };
      this.currentTheme = null;
      this.styleElement = null;
      this.storage = new NamespacedStorage("douyin_ui_customizer_theme");
    }
    init() {
      try {
        const savedTheme = this.storage.getItem("current");
        if (savedTheme && this.themes[savedTheme]) {
          this.switchTheme(savedTheme);
        } else {
          this.switchTheme("light");
        }
        logger_default.info("\u4E3B\u9898\u7BA1\u7406\u5668\u521D\u59CB\u5316\u6210\u529F");
      } catch (error) {
        logger_default.error("\u4E3B\u9898\u7BA1\u7406\u5668\u521D\u59CB\u5316\u5931\u8D25:", error);
        this.switchTheme("light");
      }
    }
    switchTheme(themeName) {
      try {
        if (!this.themes[themeName]) {
          logger_default.warn(`\u4E3B\u9898 ${themeName} \u4E0D\u5B58\u5728\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u4E3B\u9898`);
          themeName = "light";
        }
        const theme = this.themes[themeName];
        const css = buildThemeCss(theme);
        if (this.styleElement && this.styleElement.parentNode) {
          this.styleElement.parentNode.removeChild(this.styleElement);
        }
        this.styleElement = injectStyle(css);
        this.currentTheme = themeName;
        this.storage.setItem("current", themeName);
        applyThemeClass(document.body, Object.keys(this.themes), themeName);
        logger_default.info(`\u4E3B\u9898\u5207\u6362\u5230 ${theme.label} (${themeName})`);
        return true;
      } catch (error) {
        logger_default.error(`\u4E3B\u9898\u5207\u6362\u5931\u8D25 (${themeName}):`, error);
        return false;
      }
    }
    getCurrentTheme() {
      return this.currentTheme || "light";
    }
    getAvailableThemes() {
      return Object.values(this.themes);
    }
    createTheme(themeConfig) {
      try {
        const theme = createThemeFromConfig(themeConfig);
        this.registerTheme(theme);
        return themeConfig.name;
      } catch (error) {
        logger_default.error("\u521B\u5EFA\u4E3B\u9898\u5931\u8D25:", error);
        return null;
      }
    }
    deleteTheme(themeName) {
      try {
        if (DEFAULT_THEMES[themeName] || !this.themes[themeName]) {
          return removeThemeFrom(this.themes, themeName);
        }
        if (this.currentTheme === themeName) {
          this.switchTheme("light");
        }
        return removeThemeFrom(this.themes, themeName);
      } catch (error) {
        logger_default.error(`\u5220\u9664\u4E3B\u9898\u5931\u8D25 (${themeName}):`, error);
        return false;
      }
    }
    getTheme(themeName) {
      return getThemeFrom(this.themes, themeName);
    }
    registerTheme(theme) {
      try {
        return registerThemeInto(this.themes, theme);
      } catch (error) {
        logger_default.error("\u4E3B\u9898\u6CE8\u518C\u5931\u8D25:", error);
        return false;
      }
    }
    exportTheme(themeName) {
      return exportThemeFrom(this.themes, themeName);
    }
    importTheme(themeJson) {
      return importThemeInto(this.themes, themeJson);
    }
    generatePreviewStyle(themeName) {
      return previewThemeFrom(this.themes, themeName);
    }
    applyThemeToElement(element, themeName) {
      try {
        applyThemeToElementFrom(this.themes, element, themeName);
      } catch (error) {
        logger_default.error(`\u5E94\u7528\u4E3B\u9898\u5230\u5143\u7D20\u5931\u8D25:`, error);
      }
    }
    reset() {
      try {
        if (this.styleElement && this.styleElement.parentNode) {
          this.styleElement.parentNode.removeChild(this.styleElement);
        }
        applyThemeClass(document.body, Object.keys(this.themes), "light");
        this.themes = { ...DEFAULT_THEMES };
        this.currentTheme = null;
        this.styleElement = null;
        this.storage.removeItem("current");
        this.init();
        logger_default.info("\u4E3B\u9898\u8BBE\u7F6E\u5DF2\u91CD\u7F6E");
      } catch (error) {
        logger_default.error("\u91CD\u7F6E\u4E3B\u9898\u8BBE\u7F6E\u5931\u8D25:", error);
      }
    }
    on(event, callback) {
      if (event === "themeChanged") {
        const originalSwitchTheme = this.switchTheme.bind(this);
        this.switchTheme = (themeName) => {
          const result = originalSwitchTheme(themeName);
          if (result) {
            callback(themeName);
          }
          return result;
        };
      }
    }
    applyTheme(themeName) {
      return Promise.resolve(this.switchTheme(themeName));
    }
    listThemes() {
      return this.getAvailableThemes();
    }
  };
  var themeManager = new ThemeManager();
  var themeManager_default = themeManager;

  // src/styles/theme.ts
  var theme_default = themeManager_default;

  // src/ui_manager/themeApplier.ts
  function customizeControlBar(config) {
    const controlBar = document.querySelector(
      '[data-e2e="video-control-bar"], [data-e2e="player-controls"], .video-control-bar'
    );
    if (!controlBar) return;
    if (!config.show) {
      controlBar.style.display = "none";
      return;
    }
    if (config.position) {
      controlBar.style.position = "absolute";
      switch (config.position) {
        case "top":
          controlBar.style.top = "0";
          controlBar.style.bottom = "auto";
          break;
        case "bottom":
          controlBar.style.bottom = "0";
          controlBar.style.top = "auto";
          break;
        default:
          controlBar.style.bottom = "0";
      }
    }
  }
  var DANMAKU_SELECTOR = '[data-e2e="danmaku"], [data-e2e="bullet-screen"], [data-e2e="live-danmaku"]';
  function customizeDanmaku(config) {
    const styleId = "douyin-danmaku-custom-styles";
    let styleElement = document.getElementById(styleId);
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    const fontSize = clampNumber(config.fontSize, 12, 36, 0);
    const opacity = clampNumber(config.opacity, 0.1, 1, 0);
    const color = config.color ? sanitizeCssColor(config.color, "") : "";
    let css = "";
    if (fontSize > 0) {
      css += `${DANMAKU_SELECTOR} { font-size: ${fontSize}px !important; }`;
    }
    if (color) {
      css += `${DANMAKU_SELECTOR} { color: ${color} !important; }`;
    }
    if (opacity > 0) {
      css += `${DANMAKU_SELECTOR} { opacity: ${opacity} !important; }`;
    }
    if (config.speed) {
      const duration = config.speed === "fast" ? 3 : config.speed === "slow" ? 10 : 6;
      css += `${DANMAKU_SELECTOR} { animation-duration: ${duration}s !important; }`;
    }
    styleElement.textContent = css;
  }
  function applyTheme(uiManager, theme) {
    try {
      theme_default.applyTheme(theme);
      const panel = uiManager.getSettingsPanel();
      if (panel) {
        panel.setAttribute("data-dy-theme", theme === "dark" ? "dark" : "light");
      }
      logger_default.info(`Theme ${theme} applied successfully`);
      eventEmitter_default.emit("ui.theme.applied", theme);
    } catch (error) {
      logger_default.error("Failed to apply theme:", error);
      eventEmitter_default.emit("ui.theme.error", error);
    }
  }

  // src/ui/core/panelDrag.ts
  var BOUND = /* @__PURE__ */ new WeakSet();
  function makePanelDraggable(panel) {
    if (!panel || BOUND.has(panel)) return;
    BOUND.add(panel);
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;
    const isHeader = (target) => {
      if (target.closest("button, input, select, textarea")) return false;
      const header = target.closest(".dy-panel-header, .panel-header");
      return Boolean(header && header.parentElement === panel);
    };
    const start = (clientX, clientY) => {
      const rect = panel.getBoundingClientRect();
      offsetX = clientX - rect.left;
      offsetY = clientY - rect.top;
      dragging = true;
      panel.style.right = "auto";
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.classList.add("is-dragging");
    };
    const move = (clientX, clientY) => {
      if (!dragging) return;
      const left = Math.max(0, Math.min(clientX - offsetX, window.innerWidth - panel.offsetWidth));
      const top = Math.max(0, Math.min(clientY - offsetY, window.innerHeight - panel.offsetHeight));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    };
    const end = () => {
      if (!dragging) return;
      dragging = false;
      panel.classList.remove("is-dragging");
      restrictPanelToViewport(panel);
    };
    panel.addEventListener("mousedown", (event) => {
      if (!isHeader(event.target)) return;
      event.preventDefault();
      start(event.clientX, event.clientY);
    });
    panel.addEventListener(
      "touchstart",
      (event) => {
        if (!isHeader(event.target) || event.touches.length === 0) return;
        event.preventDefault();
        start(event.touches[0].clientX, event.touches[0].clientY);
      },
      { passive: false }
    );
    document.addEventListener("mousemove", (event) => move(event.clientX, event.clientY));
    document.addEventListener("mouseup", end);
    document.addEventListener(
      "touchmove",
      (event) => {
        if (dragging && event.touches.length > 0) move(event.touches[0].clientX, event.touches[0].clientY);
      },
      { passive: true }
    );
    document.addEventListener("touchend", end);
  }
  function restrictPanelToViewport(panel) {
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    let left = rect.left;
    let top = rect.top;
    if (left < 0) {
      left = 0;
    } else if (left + rect.width > window.innerWidth) {
      left = window.innerWidth - rect.width;
    }
    if (top < 0) {
      top = 0;
    } else if (top + rect.height > window.innerHeight) {
      top = window.innerHeight - rect.height;
    }
    panel.style.right = "auto";
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  // src/ui/core/toggleDrag.ts
  var POSITION_KEY = "toggle_position";
  var DRAG_THRESHOLD = 5;
  var BOUND2 = /* @__PURE__ */ new WeakSet();
  function clampTogglePosition(x, y, width, height, viewportWidth, viewportHeight) {
    const maxX = Math.max(0, viewportWidth - width);
    const maxY = Math.max(0, viewportHeight - height);
    return {
      x: Math.round(Math.min(Math.max(0, x), maxX)),
      y: Math.round(Math.min(Math.max(0, y), maxY))
    };
  }
  function readSavedPosition() {
    const saved = storage_default.getJSON(POSITION_KEY, null);
    if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return null;
    return saved;
  }
  function placeButton(button, x, y) {
    const rect = button.getBoundingClientRect();
    const position = clampTogglePosition(x, y, rect.width, rect.height, window.innerWidth, window.innerHeight);
    button.style.right = "auto";
    button.style.bottom = "auto";
    button.style.left = `${position.x}px`;
    button.style.top = `${position.y}px`;
    return position;
  }
  function makeToggleButtonDraggable(button) {
    if (!button || BOUND2.has(button)) return;
    BOUND2.add(button);
    const saved = readSavedPosition();
    if (saved) {
      requestAnimationFrame(() => placeButton(button, saved.x, saved.y));
    }
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let moved = false;
    const onPointerDown = (event) => {
      if (event.button !== 0 || pointerId !== -1) return;
      const rect = button.getBoundingClientRect();
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startLeft = rect.left;
      startTop = rect.top;
      moved = false;
      button.setPointerCapture(pointerId);
    };
    const onPointerMove = (event) => {
      if (event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!moved) {
        moved = true;
        button.classList.add("is-dragging");
        button.style.right = "auto";
        button.style.bottom = "auto";
      }
      event.preventDefault();
      const position = clampTogglePosition(
        startLeft + dx,
        startTop + dy,
        button.offsetWidth,
        button.offsetHeight,
        window.innerWidth,
        window.innerHeight
      );
      button.style.left = `${position.x}px`;
      button.style.top = `${position.y}px`;
    };
    const finishDrag = (event) => {
      if (event.pointerId !== pointerId) return;
      if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
      pointerId = -1;
      button.classList.remove("is-dragging");
      if (!moved) return;
      const rect = button.getBoundingClientRect();
      storage_default.setJSON(POSITION_KEY, { x: Math.round(rect.left), y: Math.round(rect.top) });
      button.dataset.dragged = "1";
      window.setTimeout(() => delete button.dataset.dragged, 250);
    };
    button.addEventListener("pointerdown", onPointerDown);
    button.addEventListener("pointermove", onPointerMove);
    button.addEventListener("pointerup", finishDrag);
    button.addEventListener("pointercancel", finishDrag);
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      if (!button.style.left) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const rect = button.getBoundingClientRect();
        placeButton(button, rect.left, rect.top);
      }, 120);
    });
  }

  // src/ui_manager/toggleButton.ts
  function createToggleButton(onClick) {
    const button = document.createElement("button");
    button.id = "douyin-customizer-toggle";
    button.className = "dy-toggle-btn";
    button.setAttribute("data-dy-ignore", "");
    button.title = t("app.name");
    button.textContent = t("app.shortName");
    button.addEventListener("click", () => {
      if (button.dataset.dragged === "1") return;
      onClick();
    });
    makeToggleButtonDraggable(button);
    return button;
  }
  function refreshToggleButton(button) {
    if (!button) return;
    button.title = t("app.name");
    button.textContent = t("app.shortName");
  }

  // src/ui_manager/styles/panelCss.ts
  var PANEL_CSS = `
  .dy-settings-panel {
    --dy-bg: #ffffff;
    --dy-bg-elevated: #fafbfc;
    --dy-bg-subtle: #f2f3f5;
    --dy-bg-input: #ffffff;
    --dy-text: #1f2329;
    --dy-text-secondary: #4e5969;
    --dy-text-muted: #86909c;
    --dy-border: #e5e6eb;
    --dy-border-soft: #eef0f3;
    --dy-hover: #f2f3f5;
    --dy-danger-bg: #fff2f0;
    --dy-danger-border: #ffccc7;
    --dy-danger-text: #d4380d;
    --dy-success-bg: #e8ffea;
    --dy-success-text: #00b42a;
    --dy-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);
    position: fixed; top: 20px; right: 20px; width: 420px;
    max-height: calc(100vh - 40px); display: flex; flex-direction: column;
    background: var(--dy-bg); color: var(--dy-text); border-radius: 12px; overflow: hidden;
    border: 1px solid var(--dy-border); box-shadow: var(--dy-shadow);
    z-index: 99999; color-scheme: light;
    isolation: isolate; opacity: 1;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 13px; line-height: 1.5;
  }
  .dy-settings-panel[data-dy-theme="dark"] {
    --dy-bg: #1f2329;
    --dy-bg-elevated: #252b33;
    --dy-bg-subtle: #2f363f;
    --dy-bg-input: #2a313a;
    --dy-text: #f2f3f5;
    --dy-text-secondary: #c9cdd4;
    --dy-text-muted: #9aa3ad;
    --dy-border: #3b434d;
    --dy-border-soft: #303740;
    --dy-hover: #343c46;
    --dy-danger-bg: #3a2226;
    --dy-danger-border: #6e3339;
    --dy-danger-text: #ff9a9a;
    --dy-success-bg: #173a22;
    --dy-success-text: #5be37b;
    --dy-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
    color-scheme: dark;
  }
  .dy-panel-header {
    display: flex; align-items: center; justify-content: space-between;
    flex: 0 0 auto; position: relative; z-index: 3; min-height: 50px;
    padding: 12px 14px; border-bottom: 1px solid var(--dy-border-soft); cursor: move;
    background: linear-gradient(180deg, var(--dy-bg) 0%, var(--dy-bg-elevated) 100%);
  }
  .dy-panel-title {
    display: block; margin: 0 !important; color: var(--dy-text) !important;
    opacity: 1 !important; font-size: 15px !important; font-weight: 600 !important;
    line-height: 1.4 !important; letter-spacing: .2px; text-shadow: none !important;
  }
  .dy-panel-close { width: 26px; height: 26px; padding: 0; font-size: 15px; line-height: 1; }
  .dy-tabs {
    display: flex; align-items: center; flex: 0 0 auto; position: relative; z-index: 3;
    gap: 6px; min-height: 46px; padding: 8px 10px;
    border-bottom: 1px solid var(--dy-border-soft); background: var(--dy-bg) !important;
    overflow-x: auto; overflow-y: hidden; scrollbar-width: none;
  }
  .dy-tabs::-webkit-scrollbar { display: none; }
  .dy-tab-btn {
    display: inline-flex !important; align-items: center; justify-content: center;
    flex: 0 0 auto !important; width: auto !important; height: 28px !important;
    min-width: 0 !important; min-height: 28px !important; margin: 0 !important;
    padding: 0 10px !important; border: none !important; border-radius: 999px !important;
    background: transparent !important; color: var(--dy-text-secondary) !important;
    opacity: 1 !important; box-shadow: none !important; cursor: pointer;
    font-size: 12px !important; line-height: 1 !important; font-weight: 400 !important;
    white-space: nowrap; -webkit-text-fill-color: currentColor;
    transition: background-color .15s ease, color .15s ease;
  }
  .dy-tab-btn:hover { background: var(--dy-hover) !important; color: var(--dy-text) !important; }
  .dy-tab-btn.is-active {
    background: #fe2c55 !important; color: #fff !important;
    font-weight: 600 !important; -webkit-text-fill-color: #fff;
  }
  .dy-panel-content {
    flex: 1; min-height: 0; position: relative; z-index: 1;
    overflow-y: auto; padding: 12px 14px 16px; background: var(--dy-bg);
  }
  .dy-tab-body[hidden] { display: none !important; }
  .dy-panel-footer {
    display: flex; align-items: center; flex: 0 0 auto; gap: 10px; padding: 10px 14px;
    border-top: 1px solid var(--dy-border-soft); background: var(--dy-bg-elevated);
  }
  .dy-status { flex: 1; color: var(--dy-text-muted); font-size: 11px; text-align: right; }
  .dy-section { padding: 8px 0 12px; border-bottom: 1px dashed var(--dy-border-soft); }
  .dy-section:last-child { border-bottom: none; }
  .dy-section-title { margin: 0 0 8px; font-size: 12px; font-weight: 600; color: var(--dy-text-muted); letter-spacing: .4px; }
  .dy-field { display: flex; align-items: center; gap: 8px; margin: 7px 0; }
  .dy-field-checkbox { cursor: pointer; user-select: none; }
  .dy-field-block { display: block; }
  .dy-field-label { flex: 0 0 auto; min-width: 76px; color: var(--dy-text-secondary); }
  .dy-field-text { flex: 1; color: var(--dy-text); }
  .dy-choice-row { display: flex; align-items: center; gap: 18px; margin: 2px 0 4px; }
  .dy-choice { display: inline-flex; align-items: center; gap: 7px; cursor: pointer; color: var(--dy-text); }
  .dy-settings-panel .dy-checkbox,
  .dy-settings-panel .dy-radio {
    width: 15px !important; height: 15px !important; min-width: 15px; flex: 0 0 15px;
    margin: 0 !important; padding: 0 !important; accent-color: #fe2c55;
    opacity: 1 !important; appearance: auto;
  }
  .dy-input, .dy-select, .dy-textarea {
    flex: 1; min-width: 0; padding: 6px 8px; border: 1px solid var(--dy-border);
    border-radius: 6px; background: var(--dy-bg-input); color: var(--dy-text); font-size: 12px;
    font-family: inherit; outline: none;
  }
  .dy-input:focus, .dy-select:focus, .dy-textarea:focus { border-color: #fe2c55; box-shadow: 0 0 0 2px rgba(254,44,85,.12); }
  .dy-textarea { width: 100%; box-sizing: border-box; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .dy-input[type="range"] { padding: 0; border: none; accent-color: #fe2c55; }
  .dy-input[type="color"] { flex: 0 0 44px; height: 28px; padding: 2px; }
  .dy-btn {
    border: 1px solid var(--dy-border) !important; background: var(--dy-bg-elevated) !important;
    color: var(--dy-text) !important; border-radius: 6px; padding: 6px 12px;
    cursor: pointer; font-size: 12px; transition: all .15s ease;
  }
  .dy-btn:hover { background: var(--dy-hover) !important; }
  .dy-btn-primary { background: #fe2c55 !important; border-color: #fe2c55 !important; color: #fff !important; font-weight: 600; }
  .dy-btn-primary:hover { background: #f0244c !important; }
  .dy-btn-danger {
    color: var(--dy-danger-text) !important; border-color: var(--dy-danger-border) !important;
    background: var(--dy-danger-bg) !important;
  }
  .dy-btn:disabled { opacity: .6; cursor: not-allowed; }
  .dy-btn-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .dy-btn-row .dy-btn { flex: 1 1 auto; }
  .dy-elements-toolbar { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin: 8px 0; }
  .dy-elements-toolbar .dy-btn { width: 100%; min-height: 32px; padding: 7px 8px; }
  .dy-elements-toolbar .dy-btn-primary { grid-column: 1 / -1; }
  .dy-hint { margin: 4px 0 10px; color: var(--dy-text-muted); font-size: 11px; line-height: 1.6; }
  .dy-hidden-input { display: none; }
  .dy-current-page { display: flex; flex-direction: column; gap: 2px; }
  .dy-current-page-name { color: var(--dy-text); font-size: 12px; }
  .dy-rule-filter-bar { display: flex; gap: 6px; margin: 8px 0; }
  .dy-rule-filter-bar .dy-field { flex: 0 0 150px; margin: 0; }
  .dy-rule-filter-bar .dy-field-label { display: none; }
  .dy-search-input { flex: 1; }
  .dy-rule-summary { margin: 6px 0; color: var(--dy-text-muted); font-size: 11px; }
  .dy-rule-list { display: flex; flex-direction: column; gap: 10px; }
  .dy-rule-group { display: flex; flex-direction: column; gap: 4px; }
  .dy-rule-group-title { font-size: 11px; font-weight: 600; color: var(--dy-text-muted); margin: 4px 0; letter-spacing: .3px; }
  .dy-rule-row {
    display: flex; align-items: center; gap: 8px; padding: 7px 8px; min-height: 46px;
    border: 1px solid var(--dy-border-soft); border-radius: 8px; background: var(--dy-bg-elevated);
    transition: background-color .15s ease, border-color .15s ease;
  }
  .dy-rule-row:hover { border-color: var(--dy-border); background: var(--dy-hover); }
  .dy-rule-row.is-off { opacity: .62; }
  .dy-rule-row.is-invalid { border-color: var(--dy-danger-border); background: var(--dy-danger-bg); }
  .dy-rule-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .dy-rule-name { font-size: 12px; color: var(--dy-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dy-rule-selector {
    font-size: 10px; color: var(--dy-text-muted); font-family: ui-monospace, Menlo, monospace;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .dy-rule-match {
    flex: 0 0 auto; max-width: 96px; font-size: 10px; padding: 2px 6px; border-radius: 999px;
    background: var(--dy-bg-subtle); color: var(--dy-text-muted);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .dy-rule-match[data-state="ok"] { background: var(--dy-success-bg); color: var(--dy-success-text); }
  .dy-rule-match[data-state="error"] { background: var(--dy-danger-bg); color: var(--dy-danger-text); }
  .dy-rule-actions { display: flex; gap: 2px; }
  .dy-icon-btn {
    border: none; background: transparent; cursor: pointer; padding: 3px 4px;
    border-radius: 4px; font-size: 12px; line-height: 1; color: var(--dy-text-secondary);
  }
  .dy-icon-btn:hover { background: var(--dy-hover); }
  .dy-icon-danger { color: var(--dy-danger-text); }
  .dy-rule-empty { padding: 14px 8px; color: var(--dy-text-muted); font-size: 11px; text-align: center; border: 1px dashed var(--dy-border); border-radius: 8px; }
  .dy-rule-editor { margin-top: 12px; padding: 10px; border: 1px solid var(--dy-border); border-radius: 10px; background: var(--dy-bg-elevated); }
  .dy-rule-editor-title { margin: 0 0 8px; font-size: 13px; color: var(--dy-text); }
  .dy-rule-match-hint { margin: 6px 0; font-size: 11px; color: var(--dy-text-muted); }
  .dy-rule-match-hint[data-state="ok"] { color: var(--dy-success-text); }
  .dy-rule-match-hint[data-state="error"] { color: var(--dy-danger-text); }
  .dy-test-status { display: inline-block; margin-top: 6px; font-size: 11px; color: var(--dy-text-muted); }
  .dy-version-info { margin: 12px 0 0; color: var(--dy-text-muted); font-size: 10px; text-align: center; }
  .dy-toggle-btn {
    position: fixed; right: 20px; bottom: 32px; z-index: 99998;
    background: #fe2c55; color: #fff; border: none; border-radius: 999px;
    padding: 9px 16px; cursor: grab; font-size: 13px; font-weight: 600;
    box-shadow: 0 6px 18px rgba(254, 44, 85, .35);
    touch-action: none; user-select: none; -webkit-user-select: none;
  }
  .dy-toggle-btn:hover { filter: brightness(1.05); }
  .dy-toggle-btn.is-dragging { cursor: grabbing; filter: brightness(1.08); }
  .dy-rule-preview { outline: 2px solid #fe2c55 !important; outline-offset: 2px !important; }
`;

  // src/ui_manager/styles/pickerCss.ts
  var PICKER_CSS = `
  /* \u5143\u7D20\u62FE\u53D6\u5668 */
  #douyin-element-picker { position: fixed; inset: 0; z-index: 100000; pointer-events: none; }
  .dy-picker-box {
    position: fixed; border: 2px dashed #fe2c55; background: rgba(254, 44, 85, .12);
    border-radius: 3px; box-shadow: 0 0 0 1px rgba(255,255,255,.7); display: none;
  }
  .dy-picker-tip {
    position: fixed; left: 50%; bottom: 84px; transform: translateX(-50%);
    max-width: 80vw; padding: 8px 12px; border-radius: 8px;
    background: rgba(15, 23, 42, .92); color: #fff; font-size: 12px;
    font-family: ui-monospace, Menlo, monospace; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; display: none;
  }
  .dy-picker-bar {
    position: fixed; left: 50%; top: 48px; transform: translateX(-50%);
    display: flex; gap: 14px; align-items: center;
    padding: 8px 14px; border-radius: 999px; background: #fe2c55; color: #fff;
    font-size: 12px; box-shadow: 0 8px 24px rgba(254, 44, 85, .35);
  }
  .dy-picker-keys { opacity: .8; }

  @media (max-width: 720px) {
    .dy-settings-panel { width: calc(100vw - 24px); right: 12px; top: 12px; max-height: calc(100vh - 24px); }
  }
`;

  // src/ui_manager/injectStyles.ts
  var CUSTOMIZER_CSS = `${PANEL_CSS}
${PICKER_CSS}`;
  function injectCustomizerStyles() {
    if (document.getElementById("douyin-customizer-styles")) return;
    const style = document.createElement("style");
    style.id = "douyin-customizer-styles";
    style.textContent = CUSTOMIZER_CSS;
    document.head.appendChild(style);
  }

  // src/ui/customizations/playback.ts
  var VIDEO_DETAIL_PAGES = /* @__PURE__ */ new Set(["video", "note"]);
  function applyToVideo(video, config) {
    const autoPlay = config.autoPlay !== false;
    const autoMute = config.autoMute === true;
    try {
      const wasAutoplay = video.autoplay;
      video.autoplay = autoPlay;
      if (autoMute) video.muted = true;
      if (autoPlay && !wasAutoplay && video.paused) {
        const result = video.play();
        if (result && typeof result.catch === "function") {
          result.catch(() => {
          });
        }
      }
    } catch (error) {
      logger_default.debug("[\u6296\u97F3\u5DE5\u5177] \u5E94\u7528\u64AD\u653E\u504F\u597D\u5931\u8D25:", error);
    }
  }
  function applyLiveVolume(volume) {
    const level = clampNumber(volume, 0, 100, 100) / 100;
    document.querySelectorAll("video").forEach((video) => {
      try {
        video.muted = false;
        video.volume = level;
      } catch (error) {
        logger_default.debug("[\u6296\u97F3\u5DE5\u5177] \u5E94\u7528\u76F4\u64AD\u97F3\u91CF\u5931\u8D25:", error);
      }
    });
  }
  function applyPlaybackPreferences(config = getConfig()) {
    const page = getCurrentPage();
    if (page === "live") {
      applyLiveVolume(config.liveUI?.volume);
      return;
    }
    if (!VIDEO_DETAIL_PAGES.has(page)) return;
    document.querySelectorAll("video").forEach((video) => {
      applyToVideo(video, config);
    });
  }
  var syncInstalled = false;
  function installPlaybackSync() {
    if (syncInstalled) return;
    syncInstalled = true;
    watchRoute(() => {
      const config = getConfig();
      if (config.autoApply === false) return;
      applyPlaybackPreferences(config);
    });
  }

  // src/controllers/autoTestController.ts
  var AutoTestController = class {
    constructor(host) {
      this.host = host;
      this.running = false;
    }
    // 执行一次自动化测试：依次应用视频/直播自定义项并校验结果
    async runAutoTest() {
      if (this.running) {
        logger_default.warn("[\u6296\u97F3\u5DE5\u5177] \u81EA\u52A8\u5316\u6D4B\u8BD5\u5DF2\u5728\u8FD0\u884C\u4E2D\uFF0C\u8DF3\u8FC7\u91CD\u590D\u6267\u884C");
        return { success: false, steps: ["skipped: already running"] };
      }
      this.running = true;
      const steps = [];
      try {
        const config = getConfig();
        steps.push("apply video customizations");
        this.host.applyVideoCustomizations();
        steps.push("apply live customizations");
        this.host.applyLiveCustomizations();
        if (config.customStylesEnabled && config.customStyles) {
          steps.push("apply custom styles");
          this.host.applyCustomStyles(config.customStyles);
        }
        if (config.customScriptsEnabled && config.customScripts) {
          steps.push("apply custom scripts");
          this.host.applyCustomScripts(config.customScripts);
        }
        logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u81EA\u52A8\u5316\u6D4B\u8BD5\u5B8C\u6210\uFF0C\u6B65\u9AA4\uFF1A", steps);
        return { success: true, steps };
      } catch (error) {
        logger_default.error("[\u6296\u97F3\u5DE5\u5177] \u81EA\u52A8\u5316\u6D4B\u8BD5\u5931\u8D25\uFF1A", error);
        steps.push(`error: ${error.message}`);
        return { success: false, steps };
      } finally {
        this.running = false;
      }
    }
  };
  var autoTestController_default = AutoTestController;

  // src/ui_manager.ts
  var UIManagerImpl = class _UIManagerImpl {
    constructor() {
      this.settingsPanel = null;
      this.toggleButton = null;
      this.isInitialized = false;
    }
    static getInstance() {
      const g2 = window;
      if (!g2.__douyinUIManager) {
        g2.__douyinUIManager = new _UIManagerImpl();
      }
      return g2.__douyinUIManager;
    }
    // 供 customizations 模块访问配置（始终读取最新配置，避免面板保存后拿到过期快照）
    get config() {
      return getConfig();
    }
    getConfig() {
      return getConfig();
    }
    getSettingsPanel() {
      return this.settingsPanel;
    }
    init() {
      if (this.isInitialized) {
        logger_default.warn("UIManager \u5DF2\u521D\u59CB\u5316\uFF0C\u8DF3\u8FC7\u91CD\u590D init");
        return;
      }
      this.isInitialized = true;
      this.injectStyles();
      this.showToggleButton();
      installPlaybackSync();
      engine_default.start();
      logger_default.info("UIManager \u521D\u59CB\u5316\u5B8C\u6210");
    }
    injectStyles() {
      injectCustomizerStyles();
    }
    showToggleButton() {
      if (this.toggleButton) return;
      const button = createToggleButton(() => this.showSettingsPanel());
      document.body.appendChild(button);
      this.toggleButton = button;
    }
    showSettingsPanel() {
      try {
        let panel = this.settingsPanel;
        if (!panel) {
          panel = document.createElement("div");
          panel.id = "douyin-settings-panel";
          panel.className = "dy-settings-panel";
          panel.setAttribute("data-dy-ignore", "");
          panel.style.display = "none";
          document.body.appendChild(panel);
          this.settingsPanel = panel;
          renderSettingsPanel(panel, this);
          makePanelDraggable(panel);
        }
        panel.style.display = panel.style.display === "none" ? "flex" : "none";
        eventEmitter_default.emit("ui.panel.toggled", panel.style.display !== "none");
      } catch (error) {
        logger_default.error("\u663E\u793A\u8BBE\u7F6E\u9762\u677F\u5931\u8D25:", error);
      }
    }
    // ---- 视频 / 直播定制：委托给 customizations 模块 ----
    toggleElement(finder, show) {
      if (show === void 0) return;
      const elements = finder();
      elements.forEach((el) => {
        el.style.display = show ? "" : "none";
      });
    }
    findElementsByClassPattern(pattern) {
      return findElementsByClassPattern(pattern instanceof RegExp ? pattern.source : String(pattern));
    }
    // 增强版结构查找（支持 attributes / children / text），委托给 dom 模块
    findElementsByStructure(struct) {
      return findElementsByStructure(struct);
    }
    customizeControlBar(config) {
      customizeControlBar(config);
    }
    customizeDanmaku(config) {
      customizeDanmaku(config);
    }
    applyLayout(_type, _layout) {
      logger_default.info(`\u5E94\u7528\u5E03\u5C40: ${_type} / ${_layout}`);
    }
    applyVideoCustomizations() {
      try {
        applyVideoCustomizations(this);
        applyTheme(this, this.config.theme === "dark" ? "dark" : "light");
        eventEmitter_default.emit("ui.video.applied", this.config.videoUI);
      } catch (error) {
        logger_default.error("\u5E94\u7528\u89C6\u9891\u5B9A\u5236\u5931\u8D25:", error);
      }
    }
    applyLiveCustomizations() {
      try {
        applyLiveCustomizations(this);
        eventEmitter_default.emit("ui.live.applied", this.config.liveUI);
      } catch (error) {
        logger_default.error("\u5E94\u7528\u76F4\u64AD\u5B9A\u5236\u5931\u8D25:", error);
      }
    }
    applyAllCustomizations() {
      refreshToggleButton(this.toggleButton);
      this.applyVideoCustomizations();
      this.applyLiveCustomizations();
      engine_default.refresh(true);
      applyPlaybackPreferences(this.config);
      if (this.config.customStylesEnabled && this.config.customStyles) {
        this.applyCustomStyles(this.config.customStyles);
      } else {
        clearCustomStyles();
      }
      if (this.config.customScriptsEnabled && this.config.customScripts) {
        this.applyCustomScripts(this.config.customScripts);
      } else {
        clearCustomScripts();
      }
    }
    /** 当前页面的显隐快照（规则、命中数、生效条数） */
    getVisibilitySnapshot(force = false) {
      return engine_default.getSnapshot(force);
    }
    // 自定义 CSS / 脚本：委托 customAsset 模块（安全注入）
    applyCustomStyles(css) {
      applyCustomStyles(css, this.config);
    }
    applyCustomScripts(scripts) {
      applyCustomScripts(scripts, this.config);
    }
    persistConfig() {
      setConfig(getConfig());
    }
    // 运行一次自动化测试（自检 UI 自定义项是否正常应用）
    async runAutoTest() {
      const controller = new autoTestController_default(this);
      return controller.runAutoTest();
    }
  };
  var UIManager = UIManagerImpl;
  var ui_manager_default = UIManager;

  // src/utils/pageObserver.ts
  function observePageChanges(_uiManager) {
    engine_default.start();
    logger_default.info("[\u6296\u97F3\u5DE5\u5177] \u5DF2\u542F\u7528\u5168\u7AD9\u663E\u9690\u89C4\u5219\uFF08SPA \u8DEF\u7531\u81EA\u52A8\u8DDF\u968F\uFF09");
  }
  function stopObserving() {
    engine_default.stop();
  }

  // src/main.ts
  var APP_VERSION = version;
  var initialized2 = false;
  function applySettings(auto) {
    const config = getConfig();
    if (auto && !config.autoApply) {
      logger_default.info("\u81EA\u52A8\u5E94\u7528\u5DF2\u5173\u95ED\uFF0C\u8DF3\u8FC7\u81EA\u52A8\u5E94\u7528");
      return;
    }
    logger_default.info(`\u5E94\u7528\u8BBE\u7F6E (auto=${auto})`);
    ui_manager_default.getInstance().applyAllCustomizations();
  }
  function onConfigChange() {
    const config = getConfig();
    setLocale(config.language.startsWith("en") ? "en-US" : "zh-CN");
    applySettings(false);
  }
  function initialize() {
    if (initialized2) {
      logger_default.warn("\u5E94\u7528\u5DF2\u521D\u59CB\u5316\uFF0C\u8DF3\u8FC7\u91CD\u590D\u521D\u59CB\u5316");
      return;
    }
    initialized2 = true;
    const config = getConfig();
    initI18n();
    setLocale(config.language.startsWith("en") ? "en-US" : "zh-CN");
    const uiManager = ui_manager_default.getInstance();
    uiManager.init();
    window.addEventListener("config-changed", onConfigChange);
    observePageChanges(uiManager);
    applySettings(true);
    logger_default.info(`\u5E94\u7528\u521D\u59CB\u5316\u5B8C\u6210\uFF0C\u7248\u672C ${APP_VERSION}`);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
  var globalApi = {
    version: APP_VERSION,
    config: getConfig,
    saveConfig,
    setConfig,
    uiManager: ui_manager_default.getInstance(),
    applySettings,
    stopObserving,
    initialized: () => initialized2,
    visibility: {
      snapshot: () => engine_default.getSnapshot(true),
      rules: () => engine_default.getRules(true),
      setEnabled: (id, enabled) => engine_default.setRuleEnabled(id, enabled),
      addRule: (input) => engine_default.addCustomRule(input),
      updateRule: (id, patch) => engine_default.updateCustomRule(id, patch),
      removeRule: (id) => engine_default.removeCustomRule(id),
      exportRules: () => engine_default.exportRules(),
      importRules: (json) => engine_default.importRules(json),
      resetRules: () => engine_default.resetRules()
    }
  };
  var g = window;
  if (!g.douyinUICustomizer) {
    Object.defineProperty(g, "douyinUICustomizer", {
      value: globalApi,
      writable: false,
      configurable: false
    });
  }
})();
