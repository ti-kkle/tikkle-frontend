import type {ReactNode} from 'react';
import {Button, type ButtonProps} from './button';

interface Props extends Omit<ButtonProps, 'children' | 'role' | 'aria-checked'> {
  label: ReactNode;
  checked: boolean;
  indicator?: 'check' | 'radio';
  leading?: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
}

export function SelectionOption({label, checked, indicator = 'check', leading, description, badge, className = '', ...props}: Props) {
  const radio = indicator === 'radio';
  return <Button {...props} className={`group flex min-h-(--menu-row-height) w-full gap-3 border-0 bg-transparent px-3 text-left aria-checked:bg-menu-hover disabled:cursor-default ${radio ? 'items-start rounded-lg py-3 text-base' : 'items-center rounded-[10px] py-2 text-[length:var(--menu-font-size)] transition-[background-color] duration-150 enabled:active:bg-menu-hover aria-checked:font-semibold'} ${className}`} role="radio" aria-checked={checked}>
    {radio ? <><span className="grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-(--color-gray-250) group-aria-checked:border-radio-selected dark:border-(--color-gray-550) group-aria-checked:after:size-2 group-aria-checked:after:rounded-full group-aria-checked:after:bg-radio-selected group-aria-checked:after:content-['']"/>
      <span><strong className="flex items-center gap-2 text-[length:var(--menu-font-size)] font-medium group-aria-checked:font-semibold group-disabled:text-control">{label}{badge && <em className="rounded px-1.5 py-[3px] text-[length:var(--font-size-10)] not-italic bg-(--color-gray-120) text-(--color-gray-700) dark:bg-menu-border dark:text-menu-muted">{badge}</em>}</strong>
      {description && <small className="mt-1 block text-[length:var(--font-size-12)] leading-[1.5] text-menu-muted">{description}</small>}</span></> : <>{leading}<span className="min-w-0 in-[.custom-palette-row]:flex-1 in-[.custom-palette-row]:truncate">{label}</span>
      <span className="invisible ml-auto shrink-0 text-(--color-gray-900) dark:text-(--color-gray-120) group-aria-checked:visible" aria-hidden="true">✓</span></>}
  </Button>;
}
