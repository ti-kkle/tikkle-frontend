'use client';

import {useMemo, useSyncExternalStore} from 'react';
import {decodeSnapshot} from './snapshot';

function subscribe(changed: () => void) {
  window.addEventListener('hashchange', changed);
  return () => window.removeEventListener('hashchange', changed);
}
const getHash = () => location.hash;
const getServerHash = () => '';

export function useSharedSnapshot() {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  return useMemo(() => {
    try {return {hash, snapshot: decodeSnapshot(hash), invalid: false};}
    catch {return {hash, snapshot: null, invalid: true};}
  }, [hash]);
}
