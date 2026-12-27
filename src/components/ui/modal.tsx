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
    const previousOverflow = document.body.style.overflow;
    if (app) app.inert = true;
    document.body.style.overflow = 'hidden';
    (initialFocus?.current || panel.current)?.focus({preventScroll: true});
    const viewport = window.visualViewport;
    let frame = 0;
    function resize() {
      if (!scrim.current) return;
      // Document coordinates avoid applying Safari's visual viewport offset twice
      // when it pans the page to keep the focused textarea above the keyboard.
      scrim.current.style.position = 'absolute';
      scrim.current.style.top = `${window.scrollY + (viewport?.offsetTop || 0)}px`;
      scrim.current.style.height = `${viewport?.height || window.innerHeight}px`;
      scrim.current.dataset.keyboard = String(!!viewport && window.innerHeight - viewport.height > 120);
    }
    function scheduleResize() {
      resize();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(resize);
    }
    resize();
    viewport?.addEventListener('resize', scheduleResize);
    viewport?.addEventListener('scroll', scheduleResize);
    window.addEventListener('resize', scheduleResize);
    window.addEventListener('scroll', scheduleResize);
    return () => {
      if (app) app.inert = previousInert;
      document.body.style.overflow = previousOverflow;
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

  return createPortal(<div ref={scrim} style={style} className={variant === 'sheet' ? 'editor-scrim' : 'scrim'}
    onClick={event => {if (event.currentTarget === event.target) onClose();}}>
    <section ref={panel} className={variant === 'sheet' ? 'input-sheet' : 'dialog'} role="dialog" aria-modal="true"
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
