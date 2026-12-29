'use client';

import { useEffect, useRef } from 'react';

/** One canvas over the whole page. three.js loads after the page is readable. */
export default function ShoeScene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    const root = document.documentElement.classList;
    import('@/lib/shoeScene')
      .then(({ startShoe }) => (stop.signal.aborted ? undefined : startShoe(canvas.current!, stop.signal)))
      .catch((e) => {
        if (stop.signal.aborted) return;
        console.warn('3D shoe unavailable, showing the still picture.', e);
        root.remove('live');
        root.add('flat');
      });
    return () => { stop.abort(); root.remove('live', 'flat'); };
  }, []);

  return <canvas id="scene" ref={canvas} aria-hidden="true" />;
}
