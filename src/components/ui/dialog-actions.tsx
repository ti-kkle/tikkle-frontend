import type {ReactNode} from 'react';

export function DialogActions({children, className = ''}: {children: ReactNode; className?: string}) {
  return <div className={`flex justify-end gap-2 ${className}`.trim()}>{children}</div>;
}
