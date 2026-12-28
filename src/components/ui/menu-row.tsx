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

/** A whole row remains clickable, including its optional description. */
export function MenuRow({label, layout = 'action', leading, description, descriptionId, trailing, chevron, className = '', ...props}: Props) {
  return <Button {...props} className={`${layout === 'settings' ? 'settings-row' : 'export-row'} ${className}`}>
    {leading}
    {description ? <span className="export-label"><span>{label}</span>
      <small id={descriptionId} className="export-note">{description}</small></span> : <span>{label}</span>}
    {trailing !== undefined && <span className={layout === 'settings' ? 'settings-value' : 'file-type'}>{trailing}</span>}
    {chevron && <span className="settings-chevron">›</span>}
  </Button>;
}
