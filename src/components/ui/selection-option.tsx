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
  const row = indicator === 'radio' ? 'visibility-option' : leading ? 'palette-option' : 'settings-choice';
  return <Button {...props} className={`${row} ${className}`} role="radio" aria-checked={checked}>
    {indicator === 'radio' ? <><span className="radio-dot"/><span><strong>{label}{badge && <em>{badge}</em>}</strong>
      {description && <small>{description}</small>}</span></> : <>{leading}<span>{label}</span>
      <span className="palette-selected" aria-hidden="true">✓</span></>}
  </Button>;
}
