await renderer.init();

console.log( renderer.backend.constructor.name );   // WebGPUBackend o WebGLBackend
console.log( renderer.coordinateSystem === THREE.WebGPUCoordinateSystem );
