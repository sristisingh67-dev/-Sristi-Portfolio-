export interface ImageSize {
  width: number;
  height: number;
}

export interface ImagePoint {
  x: number;
  y: number;
}

export interface CoverImageGeometry {
  scale: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  containerWidth: number;
  containerHeight: number;
}

/**
 * Geometry for CSS `object-fit: cover`. objectPosition is expressed in the same
 * 0–1 range as the computed horizontal and vertical object-position values.
 */
export function getCoverImageGeometry(
  container: ImageSize,
  source: ImageSize,
  objectPosition: ImagePoint = { x: 0.5, y: 0.5 }
): CoverImageGeometry {
  if (
    container.width <= 0 ||
    container.height <= 0 ||
    source.width <= 0 ||
    source.height <= 0
  ) {
    return {
      scale: 1,
      width: 0,
      height: 0,
      offsetX: 0,
      offsetY: 0,
      containerWidth: container.width,
      containerHeight: container.height,
    };
  }

  const scale = Math.max(
    container.width / source.width,
    container.height / source.height
  );
  const width = source.width * scale;
  const height = source.height * scale;

  return {
    scale,
    width,
    height,
    offsetX: (container.width - width) * objectPosition.x,
    offsetY: (container.height - height) * objectPosition.y,
    containerWidth: container.width,
    containerHeight: container.height,
  };
}

/** Map a normalized point in the source image to viewport coordinates. */
export function mapImagePoint(
  point: ImagePoint,
  geometry: CoverImageGeometry
): ImagePoint {
  return {
    x: geometry.offsetX + point.x * geometry.width,
    y: geometry.offsetY + point.y * geometry.height,
  };
}

/** Map normalized image-space bounds to rendered viewport bounds. */
export function mapImageBounds(
  bounds: { left: number; top: number; right: number; bottom: number },
  geometry: CoverImageGeometry
) {
  const topLeft = mapImagePoint(
    { x: bounds.left, y: bounds.top },
    geometry
  );
  const bottomRight = mapImagePoint(
    { x: bounds.right, y: bounds.bottom },
    geometry
  );

  return {
    left: topLeft.x,
    top: topLeft.y,
    right: bottomRight.x,
    bottom: bottomRight.y,
    width: bottomRight.x - topLeft.x,
    height: bottomRight.y - topLeft.y,
  };
}
