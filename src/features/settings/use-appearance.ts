'use client';

import {useEffect} from 'react';
import type {Locale, Theme} from '../mandalart/model/types';

export function useAppearance(locale: Locale, theme: Theme) {
  useEffect(() => {document.documentElement.lang = locale;}, [locale]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    function apply() {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      document.body.classList.toggle('dark', dark);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    }
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}
