// src/ui/core/panelDrag.ts v2.3.4
// 面板拖拽：基于面板级事件委托，面板内容重渲染后依旧可拖动；同一面板只绑定一次。

const BOUND = new WeakSet<HTMLElement>();

export function makePanelDraggable(panel: HTMLElement): void {
  if (!panel || BOUND.has(panel)) return;
  BOUND.add(panel);

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  const isHeader = (target: HTMLElement): boolean => {
    if (target.closest('button, input, select, textarea')) return false;
    const header = target.closest('.dy-panel-header, .panel-header');
    return Boolean(header && header.parentElement === panel);
  };

  const start = (clientX: number, clientY: number): void => {
    const rect = panel.getBoundingClientRect();
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
    dragging = true;
    panel.style.right = 'auto';
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.classList.add('is-dragging');
  };

  const move = (clientX: number, clientY: number): void => {
    if (!dragging) return;
    const left = Math.max(0, Math.min(clientX - offsetX, window.innerWidth - panel.offsetWidth));
    const top = Math.max(0, Math.min(clientY - offsetY, window.innerHeight - panel.offsetHeight));
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  };

  const end = (): void => {
    if (!dragging) return;
    dragging = false;
    panel.classList.remove('is-dragging');
    restrictPanelToViewport(panel);
  };

  panel.addEventListener('mousedown', (event: MouseEvent) => {
    if (!isHeader(event.target as HTMLElement)) return;
    event.preventDefault();
    start(event.clientX, event.clientY);
  });

  panel.addEventListener(
    'touchstart',
    (event: TouchEvent) => {
      if (!isHeader(event.target as HTMLElement) || event.touches.length === 0) return;
      event.preventDefault();
      start(event.touches[0].clientX, event.touches[0].clientY);
    },
    { passive: false }
  );

  document.addEventListener('mousemove', (event: MouseEvent) => move(event.clientX, event.clientY));
  document.addEventListener('mouseup', end);
  document.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      if (dragging && event.touches.length > 0) move(event.touches[0].clientX, event.touches[0].clientY);
    },
    { passive: true }
  );
  document.addEventListener('touchend', end);
}

/** 限制面板在可视区域内 */
export function restrictPanelToViewport(panel: HTMLElement): void {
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

  panel.style.right = 'auto';
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
}
