import type {ComponentPropsWithoutRef} from 'react';

export function NavigationGroup({className = '', ...props}: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={`flex shrink-0 items-center justify-center gap-0 ${className}`}/>;
}

export function NavigationValue({className = '', ...props}: ComponentPropsWithoutRef<'span'>) {
  return <span {...props} className={`m-0 flex min-h-(--control-size) w-(--nav-value-width) min-w-(--nav-value-width) items-center justify-center p-0 text-center tracking-normal tabular-nums ${className}`}/>;
}
