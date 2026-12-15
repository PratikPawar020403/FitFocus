export interface CalculatorsHeaderBlobsOptions {
  reducedMotion?: boolean;
  interactive?: boolean;
}

export interface CalculatorsHeaderBlobsInstance {
  svg: SVGSVGElement;
  destroy: () => void;
}

export function mountCalculatorsHeaderBlobs(
  container: HTMLElement,
  options?: CalculatorsHeaderBlobsOptions
): CalculatorsHeaderBlobsInstance;

export default mountCalculatorsHeaderBlobs;
