import { WebGPURenderer } from 'three/webgpu';

// Backend WebGPU si es posible, WebGL2 si no. El mismo grafo TSL vale para ambos.
const renderer = new WebGPURenderer( { antialias: true } );
await renderer.init();

console.log( renderer.backend.constructor.name );   // WebGPUBackend o WebGLBackend
