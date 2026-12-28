import type {ReactNode} from 'react';

export function DialogActions({children, className = ''}: {children: ReactNode; className?: string}) {
  return <div className={`dialog-actions ${className}`.trim()}>{children}</div>;
}
