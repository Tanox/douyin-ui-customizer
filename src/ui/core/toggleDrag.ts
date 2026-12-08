// src/ui/core/toggleDrag.ts v2.3.3
// 悬浮定制按钮拖拽：Pointer Events 同时支持鼠标与触屏，位置持久化并限制在可视区域内。

import storage from '../../utils/storage';

const POSITION_KEY = 'toggle_position';
const DRAG_THRESHOLD = 5;
const BOUND = new WeakSet<HTMLElement>();

interface TogglePosition {
  x: number;
  y: number;
}

/** 将坐标限制在视口内，返回可直接写入 style 的整数坐标 */
export function clampTogglePosition(
  x: number,
  y: number,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number
): TogglePosition {
  const maxX = Math.max(0, viewportWidth - width);
  const maxY = Math.max(0, viewportHeight - height);
  return {
    x: Math.round(Math.min(Math.max(0, x), maxX)),
    y: Math.round(Math.min(Math.max(0, y), maxY)),
  };
}

function readSavedPosition(): TogglePosition | null {
  const saved = storage.getJSON<TogglePosition | null>(POSITION_KEY, null);
  if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return null;
  return saved;
}

function placeButton(button: HTMLElement, x: number, y: number): TogglePosition {
  const rect = button.getBoundingClientRect();
  const position = clampTogglePosition(x, y, rect.width, rect.height, window.innerWidth, window.innerHeight);
  button.style.right = 'auto';
  button.style.bottom = 'auto';
  button.style.left = `${position.x}px`;
  button.style.top = `${position.y}px`;
  return position;
}

/** 为悬浮按钮绑定拖拽；同一按钮只绑定一次 */
export function makeToggleButtonDraggable(button: HTMLElement): void {
  if (!button || BOUND.has(button)) return;
  BOUND.add(button);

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

  const onPointerDown = (event: PointerEvent): void => {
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

  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

    if (!moved) {
      moved = true;
      button.classList.add('is-dragging');
      button.style.right = 'auto';
      button.style.bottom = 'auto';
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

  const finishDrag = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) return;
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
    pointerId = -1;
    button.classList.remove('is-dragging');

    if (!moved) return;
    const rect = button.getBoundingClientRect();
    storage.setJSON(POSITION_KEY, { x: Math.round(rect.left), y: Math.round(rect.top) });
    // 拖拽结束浏览器仍会补发一次 click，短暂标记用于阻止误开面板
    button.dataset.dragged = '1';
    window.setTimeout(() => delete button.dataset.dragged, 250);
  };

  button.addEventListener('pointerdown', onPointerDown);
  button.addEventListener('pointermove', onPointerMove);
  button.addEventListener('pointerup', finishDrag);
  button.addEventListener('pointercancel', finishDrag);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (!button.style.left) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const rect = button.getBoundingClientRect();
      placeButton(button, rect.left, rect.top);
    }, 120);
  });
}
