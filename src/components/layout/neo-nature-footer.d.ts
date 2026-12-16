export interface NeoNatureFooterOptions {
  reducedMotion?: boolean;
}

export interface NeoNatureFooterInstance {
  svg: SVGSVGElement;
  destroy: () => void;
}

export function mountFooterPebbles(
  container: HTMLElement,
  options?: NeoNatureFooterOptions
): NeoNatureFooterInstance;

export function mountFooterRibbon(
  container: HTMLElement,
  options?: NeoNatureFooterOptions
): NeoNatureFooterInstance;

export function mountNeoNatureFooterBackground(
  container: HTMLElement,
  options?: NeoNatureFooterOptions
): NeoNatureFooterInstance;

export default mountNeoNatureFooterBackground;
