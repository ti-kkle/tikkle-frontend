import type {ReactNode} from 'react';

export function Popover({label, className = '', children}: {label: string; className?: string; children: ReactNode}) {
  return <div className={`popover absolute top-[82px] z-5 max-h-[calc(100dvh-106px)] w-[min(var(--size-menu-width),90%)] overflow-y-auto rounded-[18px] border border-menu-border bg-menu-surface text-menu-text shadow-(--shadow-popover) min-[600px]:max-h-[calc(100dvh-100px)] ${className}`} role="dialog" aria-label={label}>{children}</div>;
}
