import { useEffect, useRef } from 'react';
import { mountNeoNatureBackground } from './neo-nature-background.js';

/**
 * Drop this as the first child of your hero/page wrapper (which should be position: relative),
 * then put your real UI above it. It never captures pointer events.
 */
export default function NeoNatureBackground({
  className,
  style,
  interactive = true,
}: {
  className?: string;
  style?: React.CSSProperties;
  /** Let visitors press, drag and stretch the shapes (default true). */
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const bg = mountNeoNatureBackground(ref.current, { interactive });
    return () => bg.destroy();
  }, [interactive]);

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
