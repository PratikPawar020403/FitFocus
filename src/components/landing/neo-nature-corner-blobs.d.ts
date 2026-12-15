export type CornerBlobVariant = 'tools' | 'closing';

export interface NeoNatureCornerBlobsOptions {
  variant?: CornerBlobVariant;
  reducedMotion?: boolean;
  interactive?: boolean;
}

export interface NeoNatureCornerBlobsInstance {
  svg: SVGSVGElement;
  destroy: () => void;
}

export function mountNeoNatureCornerBlobs(
  container: HTMLElement,
  options?: NeoNatureCornerBlobsOptions
): NeoNatureCornerBlobsInstance;

export default mountNeoNatureCornerBlobs;
