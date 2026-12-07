// src/ui_manager/injectStyles.ts v2.3.0
// 面板、悬浮按钮、元素拾取器与规则高亮的全部样式（一次性注入，幂等）。

const CUSTOMIZER_CSS = `
  .dy-settings-panel {
    position: fixed; top: 20px; right: 20px; width: 420px;
    max-height: calc(100vh - 40px); display: flex; flex-direction: column;
    background: #ffffff; color: #1f2329; border-radius: 12px; overflow: hidden;
    border: 1px solid #e5e6eb; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);
    z-index: 99999;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 13px; line-height: 1.5;
  }
  .dy-panel-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px; border-bottom: 1px solid #eef0f3; cursor: move;
    background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
  }
  .dy-panel-title { margin: 0; font-size: 15px; font-weight: 600; letter-spacing: .2px; }
  .dy-panel-close { width: 26px; height: 26px; padding: 0; font-size: 15px; line-height: 1; }
  .dy-tabs { display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid #eef0f3; overflow-x: auto; }
  .dy-tab-btn {
    flex: 0 0 auto; border: none; background: transparent; color: #4e5969;
    padding: 6px 10px; border-radius: 999px; cursor: pointer; font-size: 12px;
    transition: background-color .15s ease, color .15s ease;
  }
  .dy-tab-btn:hover { background: #f2f3f5; color: #1f2329; }
  .dy-tab-btn.is-active { background: #fe2c55; color: #fff; font-weight: 600; }
  .dy-panel-content { flex: 1; overflow-y: auto; padding: 12px 14px 16px; }
  .dy-tab-body[hidden] { display: none !important; }
  .dy-panel-footer {
    display: flex; align-items: center; gap: 10px; padding: 10px 14px;
    border-top: 1px solid #eef0f3; background: #fafbfc;
  }
  .dy-status { flex: 1; color: #86909c; font-size: 11px; text-align: right; }
  .dy-section { padding: 8px 0 12px; border-bottom: 1px dashed #eef0f3; }
  .dy-section:last-child { border-bottom: none; }
  .dy-section-title { margin: 0 0 8px; font-size: 12px; font-weight: 600; color: #86909c; letter-spacing: .4px; }
  .dy-field { display: flex; align-items: center; gap: 8px; margin: 7px 0; }
  .dy-field-checkbox { cursor: pointer; user-select: none; }
  .dy-field-block { display: block; }
  .dy-field-label { flex: 0 0 auto; min-width: 76px; color: #4e5969; }
  .dy-field-text { flex: 1; color: #1f2329; }
  .dy-checkbox { width: 15px; height: 15px; accent-color: #fe2c55; margin: 0; }
  .dy-input, .dy-select, .dy-textarea {
    flex: 1; min-width: 0; padding: 6px 8px; border: 1px solid #dcdfe6;
    border-radius: 6px; background: #fff; color: #1f2329; font-size: 12px;
    font-family: inherit; outline: none;
  }
  .dy-input:focus, .dy-select:focus, .dy-textarea:focus { border-color: #fe2c55; box-shadow: 0 0 0 2px rgba(254,44,85,.12); }
  .dy-textarea { width: 100%; box-sizing: border-box; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .dy-input[type="range"] { padding: 0; border: none; accent-color: #fe2c55; }
  .dy-input[type="color"] { flex: 0 0 44px; height: 28px; padding: 2px; }
  .dy-btn {
    border: 1px solid #dcdfe6; background: #ffffff; color: #1f2329; border-radius: 6px;
    padding: 6px 12px; cursor: pointer; font-size: 12px; transition: all .15s ease;
  }
  .dy-btn:hover { background: #f2f3f5; }
  .dy-btn-primary { background: #fe2c55; border-color: #fe2c55; color: #fff; font-weight: 600; }
  .dy-btn-primary:hover { background: #f0244c; }
  .dy-btn-danger { color: #d4380d; border-color: #ffccc7; background: #fff2f0; }
  .dy-btn-danger:hover { background: #ffe7e5; }
  .dy-btn:disabled { opacity: .6; cursor: not-allowed; }
  .dy-btn-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .dy-btn-row .dy-btn { flex: 1 1 auto; }
  .dy-hint { margin: 4px 0 10px; color: #86909c; font-size: 11px; line-height: 1.6; }
  .dy-hidden-input { display: none; }
  .dy-current-page { display: flex; flex-direction: column; gap: 2px; }
  .dy-current-page-name { color: #1f2329; font-size: 12px; }
  .dy-rule-filter-bar { display: flex; gap: 6px; margin: 8px 0; }
  .dy-rule-filter-bar .dy-field { flex: 0 0 150px; margin: 0; }
  .dy-rule-filter-bar .dy-field-label { display: none; }
  .dy-search-input { flex: 1; }
  .dy-rule-summary { margin: 6px 0; color: #86909c; font-size: 11px; }
  .dy-rule-list { display: flex; flex-direction: column; gap: 10px; }
  .dy-rule-group { display: flex; flex-direction: column; gap: 4px; }
  .dy-rule-group-title { font-size: 11px; font-weight: 600; color: #86909c; margin: 4px 0; letter-spacing: .3px; }
  .dy-rule-row {
    display: flex; align-items: center; gap: 8px; padding: 6px 6px;
    border: 1px solid #f0f1f4; border-radius: 8px; background: #fff;
    transition: background-color .15s ease, border-color .15s ease;
  }
  .dy-rule-row:hover { border-color: #e5e6eb; background: #fafbfc; }
  .dy-rule-row.is-off { opacity: .62; }
  .dy-rule-row.is-invalid { border-color: #ffccc7; background: #fff7f6; }
  .dy-rule-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .dy-rule-name { font-size: 12px; color: #1f2329; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dy-rule-selector {
    font-size: 10px; color: #86909c; font-family: ui-monospace, Menlo, monospace;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .dy-rule-match { flex: 0 0 auto; font-size: 10px; padding: 2px 6px; border-radius: 999px; background: #f2f3f5; color: #86909c; }
  .dy-rule-match[data-state="ok"] { background: #e8ffea; color: #00b42a; }
  .dy-rule-match[data-state="error"] { background: #fff2f0; color: #d4380d; }
  .dy-rule-actions { display: flex; gap: 2px; }
  .dy-icon-btn {
    border: none; background: transparent; cursor: pointer; padding: 3px 4px;
    border-radius: 4px; font-size: 12px; line-height: 1; color: #4e5969;
  }
  .dy-icon-btn:hover { background: #f2f3f5; }
  .dy-icon-danger { color: #d4380d; }
  .dy-rule-empty { padding: 14px 8px; color: #86909c; font-size: 11px; text-align: center; border: 1px dashed #e5e6eb; border-radius: 8px; }
  .dy-rule-editor { margin-top: 12px; padding: 10px; border: 1px solid #e5e6eb; border-radius: 10px; background: #fafbfc; }
  .dy-rule-editor-title { margin: 0 0 8px; font-size: 13px; }
  .dy-rule-match-hint { margin: 6px 0; font-size: 11px; color: #86909c; }
  .dy-rule-match-hint[data-state="ok"] { color: #00b42a; }
  .dy-rule-match-hint[data-state="error"] { color: #d4380d; }
  .dy-test-status { display: inline-block; margin-top: 6px; font-size: 11px; color: #86909c; }
  .dy-version-info { margin: 12px 0 0; color: #c9cdd4; font-size: 10px; text-align: center; }
  .dy-toggle-btn {
    position: fixed; right: 20px; bottom: 32px; z-index: 99998;
    background: #fe2c55; color: #fff; border: none; border-radius: 999px;
    padding: 9px 16px; cursor: pointer; font-size: 13px; font-weight: 600;
    box-shadow: 0 6px 18px rgba(254, 44, 85, .35);
  }
  .dy-toggle-btn:hover { filter: brightness(1.05); }
  .dy-rule-preview { outline: 2px solid #fe2c55 !important; outline-offset: 2px !important; }

  /* 元素拾取器 */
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

// 注入自定义器基础样式（幂等）
export function injectCustomizerStyles(): void {
  if (document.getElementById('douyin-customizer-styles')) return;
  const style = document.createElement('style');
  style.id = 'douyin-customizer-styles';
  style.textContent = CUSTOMIZER_CSS;
  document.head.appendChild(style);
}
