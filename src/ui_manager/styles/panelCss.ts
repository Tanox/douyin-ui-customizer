// src/ui_manager/styles/panelCss.ts v2.3.3
// 设置面板与悬浮按钮样式（CSS 文本，注入逻辑见 ../injectStyles）。

export const PANEL_CSS = `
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
