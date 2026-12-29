import type {ReactNode} from 'react';
import {Button, type ButtonProps} from './button';

interface Props extends Omit<ButtonProps, 'children'> {
  label: ReactNode;
  layout?: 'settings' | 'action';
  leading?: ReactNode;
  description?: ReactNode;
  descriptionId?: string;
  trailing?: ReactNode;
  chevron?: boolean;
}

/** Descriptions share the same native button and click target. */
export function MenuRow({label, layout = 'action', leading, description, descriptionId, trailing, chevron, className = '', ...props}: Props) {
  const settings = layout === 'settings';
  return <Button {...props} className={`relative flex min-h-(--menu-row-height) w-full gap-3 rounded-[10px] border-0 bg-transparent px-3 text-left text-[length:var(--menu-font-size)] enabled:hover:bg-menu-hover enabled:active:bg-menu-hover disabled:cursor-default ${settings ? 'settings-row items-center py-2 transition-[background-color] duration-150 disabled:opacity-40 [&+.settings-row]:mt-2 [&+.settings-row]:before:absolute [&+.settings-row]:before:inset-x-3 [&+.settings-row]:before:-top-1 [&+.settings-row]:before:h-px [&+.settings-row]:before:bg-menu-border' : 'items-start py-3 [&>.icon]:size-5 [&>.icon]:shrink-0'} ${className}`}>
    {leading}
    {description ? <span className="block min-w-0 flex-1 leading-5"><span>{label}</span>
      <small id={descriptionId} className="mt-1 block text-[length:var(--font-size-12)] leading-[1.5] font-normal text-menu-muted">{description}</small></span> : <span>{label}</span>}
    {trailing !== undefined && <span className={`ml-auto text-menu-muted ${settings ? 'text-[length:var(--font-size-12)]' : 'text-[length:var(--font-size-11)] leading-5 tracking-[0.5px]'}`}>{trailing}</span>}
    {chevron && <span className="text-[length:var(--font-size-20)] text-(--color-gray-400)">›</span>}
  </Button>;
}
