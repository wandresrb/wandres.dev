const top = near * Math.tan( THREE.MathUtils.DEG2RAD * 0.5 * fov ) / zoom;
const height = 2 * top;
const width = aspect * height;
const left = - 0.5 * width;
// ...y al final:
projectionMatrix.makePerspective( left, left + width, top, top - height, near, far, coordinateSystem, reversedDepth );
