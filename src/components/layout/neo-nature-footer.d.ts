export interface NeoNatureFooterOptions {
  reducedMotion?: boolean;
}

export interface NeoNatureFooterInstance {
  svg: SVGSVGElement;
  destroy: () => void;
}

export function mountNeoNatureFooterBackground(
  container: HTMLElement,
  options?: NeoNatureFooterOptions
): NeoNatureFooterInstance;

export default mountNeoNatureFooterBackground;
