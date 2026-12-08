// src/ui_manager/styles/pickerCss.ts v2.3.2
// 元素拾取器样式（CSS 文本，注入逻辑见 ../injectStyles）。

export const PICKER_CSS = `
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
