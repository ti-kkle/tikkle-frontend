'use client';

import {useEffect, useState} from 'react';

export type EditorPopover = 'years' | 'settings' | 'share';

export function useEditorPopover() {
  const [popup, setPopup] = useState<EditorPopover | null>(null);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.popover,[data-popup]')) setPopup(null);
    };
    const escape = (event: KeyboardEvent) => {if (event.key === 'Escape') setPopup(null);};
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape);};
  }, []);
  return {
    popup,
    closePopup: () => setPopup(null),
    togglePopup: (next: EditorPopover) => setPopup(current => current === next ? null : next)
  };
}
