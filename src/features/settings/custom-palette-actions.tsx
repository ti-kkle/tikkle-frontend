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

  return <div ref={root} className="relative shrink-0">
    <Button ref={trigger} className="grid size-(--control-size) place-items-center rounded-[10px] border-0 bg-transparent p-0 text-[length:var(--font-size-18)] leading-none text-control shadow-none hover:bg-menu-hover active:bg-menu-hover aria-expanded:bg-menu-hover" aria-label={t('custom_palette_actions', {name})}
      aria-haspopup="menu" aria-expanded={open} onClick={() => open ? close() : show()}
      onKeyDown={event => {if (event.key === 'ArrowDown') {event.preventDefault(); show();}}}>⋯</Button>
    {open && <div ref={menu} className={`absolute right-0 z-1 min-w-[110px] rounded-[10px] border border-menu-border bg-menu-surface p-1 ${above ? 'bottom-[calc(100%-4px)]' : 'top-[calc(100%-4px)]'}`} role="menu"
      aria-label={t('custom_palette_actions', {name})} onKeyDown={navigate}>
      <Button role="menuitem" className="block min-h-(--control-size) w-full rounded-md border-0 bg-transparent px-3 py-2 text-left text-[length:var(--menu-font-size)] text-menu-text hover:bg-menu-hover focus-visible:bg-menu-hover active:bg-menu-pressed" aria-label={t('custom_palette_edit_named', {name})} onClick={() => {close(); onEdit();}}>{t('custom_palette_edit_action')}</Button>
      <div className="mx-2 my-1 border-t border-menu-border" role="separator" />
      <Button role="menuitem" className="block min-h-(--control-size) w-full rounded-md border-0 bg-transparent px-3 py-2 text-left text-[length:var(--menu-font-size)] text-danger-text hover:bg-menu-hover focus-visible:bg-menu-hover active:bg-menu-pressed" aria-label={t('custom_palette_delete_named', {name})}
        onClick={() => {close(); onDelete();}}>{t('custom_palette_delete_action')}</Button>
    </div>}
  </div>;
}
