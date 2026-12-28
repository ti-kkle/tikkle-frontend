'use client';

import {useEffect, useLayoutEffect, useState} from 'react';

export type EditorPopover = 'years' | 'settings' | 'share';

export function useEditorPopover() {
  const [popup, setPopup] = useState<EditorPopover | null>(null);
  useLayoutEffect(() => {
    if (!popup) return;
    const anchor = document.querySelector<HTMLElement>(`[data-popup="${popup}"]`);
    const panel = document.querySelector<HTMLElement>(popup === 'years' ? '.year-picker' : popup === 'settings' ? '.settings-popover' : '.export-menu');
    if (!anchor || !panel) return;
    const viewport = window.visualViewport;
    const tokens = getComputedStyle(document.documentElement);
    const gap = parseFloat(tokens.getPropertyValue('--space-8')) || 8;
    const edge = parseFloat(tokens.getPropertyValue('--space-16')) || 16;
    function position() {
      if (!anchor || !panel) return;
      const start = viewport?.offsetLeft || 0;
      const end = start + (viewport?.width || window.innerWidth);
      const bottom = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight);
      Object.assign(panel.style, {position: 'fixed', right: 'auto', bottom: 'auto', transform: 'none', maxWidth: `${end - start - edge * 2}px`});
      const button = anchor.getBoundingClientRect();
      const width = panel.getBoundingClientRect().width;
      const board = anchor.closest('.main')?.querySelector('.board')?.getBoundingClientRect();
      const preferredLeft = popup === 'years' ? (board?.left ?? button.left)
        : (board?.right ?? button.right) - width;
      const left = Math.max(start + edge, Math.min(preferredLeft, end - width - edge));
      const top = Math.max((viewport?.offsetTop || 0) + edge, Math.min(button.bottom + gap, bottom - edge - 44));
      Object.assign(panel.style, {left: `${left}px`, top: `${top}px`, maxHeight: `${Math.max(44, bottom - top - edge)}px`});
    }
    position();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position);
    observer?.observe(anchor);
    observer?.observe(panel);
    // The centered board can move without the button itself changing size.
    const workspace = anchor.closest('.main');
    if (workspace) observer?.observe(workspace);
    const board = workspace?.querySelector('.board');
    if (board) observer?.observe(board);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
    };
  }, [popup]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      if (event.target instanceof Element && !event.target.closest('.popover,[data-popup]')) setPopup(null);
    };
    const escape = (event: KeyboardEvent) => {if (event.key === 'Escape') setPopup(null);};
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape);};
  }, []);
  return {
    popup,
    closePopup: () => setPopup(null),
    togglePopup: (next: EditorPopover) => setPopup(current => current === next ? null : next)
  };
}
