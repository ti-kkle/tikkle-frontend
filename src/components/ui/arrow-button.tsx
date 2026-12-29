import type {ButtonHTMLAttributes} from 'react';
import {Button} from './button';
import {Icon} from './icon';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> {
  direction: 'previous' | 'next';
  label: string;
}

export function ArrowButton({direction, label, ...props}: Props) {
  return <Button {...props} type="button" className="nav-arrow grid size-(--control-size) min-h-(--control-size) shrink-0 place-items-center border-0 bg-transparent p-0 text-control disabled:cursor-default disabled:text-control-disabled [&>.icon]:size-[22px] [&>.icon]:stroke-[1.6]" aria-label={label}>
    <Icon name={direction === 'previous' ? 'chevronLeft' : 'chevronRight'}/>
  </Button>;
}
