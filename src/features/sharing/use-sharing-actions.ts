'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {encodeSnapshot} from './snapshot';
import {exportPNG} from './export-png';
import type {YearData} from '../mandalart/model/types';

export function useSharingActions(year: number, data: YearData, notify: (key: string) => void) {
  const t = useTranslations();
  const [copyURL, setCopyURL] = useState('');
  async function share() {
    const url = new URL(location.href);
    url.hash = `share=${encodeSnapshot(year, data)}`;
    try {await navigator.clipboard.writeText(url.href); notify('snapshot_link_copied');}
    catch {setCopyURL(url.href);}
  }
  async function savePNG() {
    try {await exportPNG(year, data, t('goals_for_the_year')); notify('image_saved');}
    catch {notify('export_failed');}
  }
  return {copyURL, closeCopy: () => setCopyURL(''), share, savePNG};
}
