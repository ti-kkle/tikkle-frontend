'use client';

import {useLayoutEffect, useRef, type RefObject} from 'react';
import type {YearData} from '../model/types';

export function useFitGridText(boardRef: RefObject<HTMLDivElement | null>, data: YearData, full: boolean) {
  const cache = useRef(new WeakMap<HTMLElement, string>());

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    let frame = 0;
    function fit() {
      if (!board) return;
      const boardWidth = board.getBoundingClientRect().width;
      if (boardWidth > 0) board.closest<HTMLElement>('.main')?.style.setProperty('--rendered-board-width', `${boardWidth}px`);
      for (const cell of board.querySelectorAll<HTMLElement>('.cell')) {
        const text = cell.querySelector<HTMLElement>('.cell-text');
        if (!text) continue;
        const style = getComputedStyle(cell);
        const width = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const height = cell.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        if (width <= 0 || height <= 0) continue;
        const maximum = parseFloat(style.fontSize);
        const key = `${width}:${height}:${maximum}:${text.textContent}`;
        if (cache.current.get(cell) === key && text.style.fontSize) continue;
        const fits = (size: number) => {
          text.style.fontSize = `${size}px`;
          return text.scrollHeight <= height + 0.5 && text.scrollWidth <= width + 0.5;
        };
        if (!fits(maximum)) {
          let low = 0.05, high = maximum;
          for (let step = 0; step < 9; step++) {
            const middle = (low + high) / 2;
            if (fits(middle)) low = middle;
            else high = middle;
          }
          text.style.fontSize = `${Math.floor(low * 100) / 100}px`;
        }
        cache.current.set(cell, key);
      }
    }
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    observer.observe(board);
    return () => {observer.disconnect(); cancelAnimationFrame(frame);};
  }, [boardRef, data, full]);
}
