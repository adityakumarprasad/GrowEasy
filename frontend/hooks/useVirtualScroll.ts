import { useState, useEffect, UIEvent } from 'react';

interface UseVirtualScrollOptions {
  itemHeight: number;
  viewportHeight: number;
  totalItems: number;
  buffer?: number;
}

export function useVirtualScroll({
  itemHeight,
  viewportHeight,
  totalItems,
  buffer = 20,
}: UseVirtualScrollOptions) {
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = totalItems * itemHeight;

  // Calculate index range
  let startIndex = Math.floor(scrollTop / itemHeight) - buffer;
  startIndex = Math.max(0, startIndex);

  let endIndex = Math.floor((scrollTop + viewportHeight) / itemHeight) + buffer;
  endIndex = Math.min(totalItems - 1, endIndex);

  // Top offset padding to position the translated block
  const offsetTop = startIndex * itemHeight;

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  return {
    startIndex,
    endIndex,
    offsetTop,
    totalHeight,
    onScroll,
  };
}
