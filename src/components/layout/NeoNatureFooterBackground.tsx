import { useEffect, useRef } from 'react';
import { mountNeoNatureFooterBackground } from './neo-nature-footer.js';

export default function NeoNatureFooterBackground({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const bg = mountNeoNatureFooterBackground(ref.current);
    return () => bg.destroy();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
}
