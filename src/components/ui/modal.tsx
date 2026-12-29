'use client';

import {useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject} from 'react';
import {createPortal} from 'react-dom';

interface Props {
  children: ReactNode;
  onClose: () => void;
  label?: string;
  labelledBy?: string;
  variant?: 'sheet' | 'dialog';
  initialFocus?: RefObject<HTMLElement | null>;
  style?: CSSProperties;
}

export function Modal({children, onClose, label, labelledBy, variant = 'dialog', initialFocus, style}: Props) {
  const scrim = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const app = document.getElementById('app');
    const previousInert = app?.inert || false;
    const body = document.body;
    const panelElement = panel.current;
    const savedScroll = {x: window.scrollX, y: window.scrollY};
    const previousBody = {position: body.style.position, top: body.style.top, left: body.style.left,
      width: body.style.width, overflow: body.style.overflow};
    if (app) app.inert = true;
    // overflow:hidden alone still lets iOS pan the document when focusing a field.
    Object.assign(body.style, {position: 'fixed', top: `${-savedScroll.y}px`,
      left: `${-savedScroll.x}px`, width: '100%', overflow: 'hidden'});
    const viewport = window.visualViewport;
    let frame = 0;
    function resize() {
      if (!scrim.current) return;
      scrim.current.style.position = 'fixed';
      scrim.current.style.top = `${viewport?.offsetTop || 0}px`;
      scrim.current.style.height = `${viewport?.height || window.innerHeight}px`;
      scrim.current.dataset.keyboard = String(!!viewport && window.innerHeight - viewport.height > 120);
    }
    function scheduleResize() {
      resize();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(resize);
    }
    resize();
    (initialFocus?.current || panel.current)?.focus({preventScroll: true});
    viewport?.addEventListener('resize', scheduleResize);
    viewport?.addEventListener('scroll', scheduleResize);
    window.addEventListener('resize', scheduleResize);
    window.addEventListener('scroll', scheduleResize);
    return () => {
      if (app) app.inert = previousInert;
      if (panelElement?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      Object.assign(body.style, previousBody);
      if (window.scrollX !== savedScroll.x || window.scrollY !== savedScroll.y) window.scrollTo(savedScroll.x, savedScroll.y);
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', scheduleResize);
      viewport?.removeEventListener('scroll', scheduleResize);
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('scroll', scheduleResize);
      queueMicrotask(() => {
        if (trigger?.isConnected && !document.querySelector('[aria-modal="true"]')) trigger.focus({preventScroll: true});
      });
    };
  }, [initialFocus]);

  return createPortal(<div ref={scrim} style={style} className={variant === 'sheet' ? 'editor-scrim fixed inset-x-0 top-0 z-20 flex items-center justify-center overscroll-contain bg-(--color-overlay-20) px-4 py-3 min-[600px]:p-6' : 'fixed inset-0 z-20 flex items-center justify-center bg-(--color-overlay-33) p-5'}
    onClick={event => {if (event.currentTarget === event.target) onClose();}}>
    <section ref={panel} className={variant === 'sheet' ? 'input-sheet flex max-h-full w-[min(var(--size-mobile-editor-width),100%)] flex-col overflow-hidden rounded-[20px] border-menu-border bg-menu-surface px-5 py-4 text-menu-text shadow-(--shadow-editor) min-[600px]:block min-[600px]:w-[min(var(--size-editor-width),100%)] min-[600px]:overflow-auto min-[600px]:px-7 min-[600px]:py-6 min-[600px]:shadow-(--shadow-bottom-sheet) min-[600px]:motion-safe:animate-[sheet-appear_0.18s_ease-out]' : 'max-h-full w-[min(var(--size-dialog-width),100%)] overflow-y-auto rounded-[20px] border-menu-border bg-menu-surface p-6 text-menu-text shadow-(--shadow-dialog) [&_h2]:mb-2 [&_h2]:text-[length:var(--font-size-18)] [&_h2]:leading-[1.5] [&_p]:text-[length:var(--font-size-14)] [&_p]:leading-[1.6] [&_p]:text-menu-muted'} role="dialog" aria-modal="true"
      aria-label={label} aria-labelledby={labelledBy} tabIndex={-1} onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); onClose();}
        if (event.key !== 'Tab') return;
        const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),textarea:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]'
        ) || []).filter(element => !element.closest('[hidden]') && getComputedStyle(element).display !== 'none');
        const first = controls[0], last = controls[controls.length - 1];
        if (!first) {event.preventDefault(); return;}
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) {
          event.preventDefault(); first.focus();
        }
      }}>{children}</section>
  </div>, document.body);
}
