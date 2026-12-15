import { useEffect, useRef } from 'react';
import {
  mountNeoNatureCornerBlobs,
  type CornerBlobVariant,
} from './neo-nature-corner-blobs.js';

export default function NeoNatureCornerBlobs({
  variant,
  interactive = true,
  className,
}: {
  variant: CornerBlobVariant;
  interactive?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const instance = mountNeoNatureCornerBlobs(ref.current, {
      variant,
      interactive,
    });
    return () => instance.destroy();
  }, [variant, interactive]);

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
      }}
    />
  );
}
