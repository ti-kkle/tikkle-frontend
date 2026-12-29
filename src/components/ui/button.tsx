import type {ComponentPropsWithRef} from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'text' | 'icon' | 'plain';
export type ButtonProps = ComponentPropsWithRef<'button'> & {variant?: ButtonVariant};

const actionClasses = 'min-h-(--control-size) rounded-full border-0 px-5 py-0 in-[.input-sheet]:px-[22px] text-[length:var(--font-size-13)] disabled:cursor-default disabled:opacity-45';
const variantClasses: Record<ButtonVariant, string> = {
  primary: `${actionClasses} bg-primary-surface text-primary-text enabled:hover:bg-primary-hover`,
  secondary: `${actionClasses} bg-menu-hover text-menu-text`,
  danger: `${actionClasses} bg-danger-surface text-white enabled:hover:bg-danger-hover`,
  text: 'my-2 mb-4 block min-h-(--control-size) border-0 bg-transparent px-0 py-2 text-left text-[length:var(--font-size-13)] leading-[1.5] underline underline-offset-3',
  icon: 'block size-(--control-size) shrink-0 rounded-[50%] border-0 bg-transparent p-0 text-[length:var(--font-size-22)] font-light text-control hover:bg-transparent in-[.input-sheet]:translate-x-[11px] in-[.settings-popover]:translate-x-2',
  plain: ''
};

/** Visual variants live here; callers supply feature layout only. */
export function Button({variant = 'plain', className = '', type = 'button', ...props}: ButtonProps) {
  return <button {...props} type={type} data-variant={variant}
    className={['ui-button', variantClasses[variant], className].filter(Boolean).join(' ')}/>;
}
