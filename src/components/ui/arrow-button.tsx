import type {ButtonHTMLAttributes} from 'react';
import {Button} from './button';
import {Icon} from './icon';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> {
  direction: 'previous' | 'next';
  label: string;
}

export function ArrowButton({direction, label, ...props}: Props) {
  return <Button {...props} type="button" className="nav-arrow" aria-label={label}>
    <Icon name={direction === 'previous' ? 'chevronLeft' : 'chevronRight'}/>
  </Button>;
}
