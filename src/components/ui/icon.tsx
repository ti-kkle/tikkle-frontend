const paths = {
  settings: 'm11 2-1 3-3 2-3-1-2 4 2 2v3l-2 2 2 4 3-1 3 2 1 3h4l1-3 3-2 3 1 2-4-2-2v-3l2-2-2-4-3 1-3-2-1-3h-4ZM13 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  share: 'M13 17V2m-5 5 5-5 5 5M6 12H3v12h20V12h-3',
  download: 'M12 3v15m-6-6 6 6 6-6M4 18v5h16v-5',
  upload: 'M12 18V3m-6 6 6-6 6 6M4 18v5h16v-5',
  chevronLeft: 'm16 7-6 6 6 6',
  chevronRight: 'm10 7 6 6-6 6',
  grid: 'M3 3h7v7H3zM16 3h7v7h-7zM3 16h7v7H3zM16 16h7v7h-7z',
  pen: 'm5 18-1 6 6-1L23 10l-5-5L5 18Zm11-11 5 5'
} as const;
export function Icon({name}: {name: keyof typeof paths}) {
  return <svg className="icon size-7 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" viewBox="0 0 26 26" aria-hidden="true"><path d={paths[name]}/></svg>;
}
