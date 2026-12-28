'use client';

import {useEffect, useRef, useState, type KeyboardEvent} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';

export function CustomPaletteActions({name, onEdit, onDelete}: {name: string; onEdit: () => void; onDelete: () => void}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({preventScroll: true});
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function show() {
    const button = trigger.current?.getBoundingClientRect();
    const panel = root.current?.closest('.popover')?.getBoundingClientRect();
    const control = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--control-size')) || 44;
    setAbove(!!button && !!panel && button.top - panel.top > control * 2 + 28);
    setOpen(true);
  }
  function close() {setOpen(false); trigger.current?.focus({preventScroll: true});}
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); close(); return;}
    if (event.key === 'Tab') {close(); return;}
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') || []);
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !items.length) return;
    event.preventDefault();
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next].focus();
  }

  return <div ref={root} className="custom-palette-actions">
    <Button ref={trigger} className="custom-palette-more" aria-label={t('custom_palette_actions', {name})}
      aria-haspopup="menu" aria-expanded={open} onClick={() => open ? close() : show()}
      onKeyDown={event => {if (event.key === 'ArrowDown') {event.preventDefault(); show();}}}>⋯</Button>
    {open && <div ref={menu} className={`custom-palette-menu${above ? ' opens-above' : ''}`} role="menu"
      aria-label={t('custom_palette_actions', {name})} onKeyDown={navigate}>
      <Button role="menuitem" aria-label={t('custom_palette_edit_named', {name})} onClick={() => {close(); onEdit();}}>{t('custom_palette_edit_action')}</Button>
      <div className="custom-palette-menu-divider" role="separator" />
      <Button role="menuitem" className="custom-palette-delete" aria-label={t('custom_palette_delete_named', {name})}
        onClick={() => {close(); onDelete();}}>{t('custom_palette_delete_action')}</Button>
    </div>}
  </div>;
}
