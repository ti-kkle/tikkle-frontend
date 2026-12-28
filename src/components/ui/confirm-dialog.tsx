'use client';

import {DialogActions} from './dialog-actions';
import {useId, useRef, type ReactNode} from 'react';
import {Button} from './button';
import {Modal} from './modal';

interface Props {
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
  disabled?: boolean;
  dangerous?: boolean;
  backup?: {label: string; onSave: () => void};
}

/** One layout and a safe initial focus for destructive and replacement actions. */
export function ConfirmDialog({title, children, cancelLabel, confirmLabel, onClose, onConfirm, disabled, dangerous, backup}: Props) {
  const titleId = useId();
  const cancel = useRef<HTMLButtonElement>(null);
  return <Modal labelledBy={titleId} initialFocus={cancel} onClose={onClose}>
    <h2 id={titleId}>{title}</h2>
    {children}
    {backup && <Button variant="text" onClick={backup.onSave}>{backup.label}</Button>}
    <DialogActions>
      <Button ref={cancel} variant="secondary" onClick={onClose}>{cancelLabel}</Button>
      <Button variant={dangerous ? 'danger' : 'primary'} disabled={disabled} onClick={onConfirm}>{confirmLabel}</Button>
    </DialogActions>
  </Modal>;
}
