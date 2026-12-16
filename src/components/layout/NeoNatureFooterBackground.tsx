import { useEffect, useRef } from 'react';
import { mountFooterPebbles, mountFooterRibbon } from './neo-nature-footer.js';

export function FooterPebblesLayer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const inst = mountFooterPebbles(ref.current);
    return () => inst.destroy();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    />
  );
}

export function FooterRibbonLayer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const inst = mountFooterRibbon(ref.current);
    return () => inst.destroy();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[66%] z-0 overflow-visible select-none"
    />
  );
}

export default FooterPebblesLayer;
