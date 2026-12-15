export interface NeoNatureBackgroundOptions {
  reducedMotion?: boolean;
  interactive?: boolean;
}

export interface NeoNatureBackgroundInstance {
  svg: SVGSVGElement;
  destroy: () => void;
}

export function mountNeoNatureBackground(
  container: HTMLElement,
  options?: NeoNatureBackgroundOptions
): NeoNatureBackgroundInstance;

export default mountNeoNatureBackground;
