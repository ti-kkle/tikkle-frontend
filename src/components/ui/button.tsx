import type {ComponentPropsWithRef} from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'text' | 'icon' | 'plain';
export type ButtonProps = ComponentPropsWithRef<'button'> & {variant?: ButtonVariant};

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'pill primary', secondary: 'pill', danger: 'reset-confirm',
  text: 'restore-download', icon: 'sheet-close', plain: ''
};

/** Shared native button semantics; feature classes only supply layout or sizing. */
export function Button({variant = 'plain', className = '', type = 'button', ...props}: ButtonProps) {
  return <button {...props} type={type} data-variant={variant}
    className={['ui-button', variantClasses[variant], className].filter(Boolean).join(' ')}/>;
}
