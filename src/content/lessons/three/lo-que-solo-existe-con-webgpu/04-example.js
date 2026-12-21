import { WebGPURenderer } from 'three/webgpu';

const renderer = new WebGPURenderer();
await renderer.init();

// Consultar SIEMPRE despues de init: antes lanza.
if ( renderer.hasFeature( 'timestamp-query' ) ) {
  // medicion precisa disponible
}

if ( renderer.hasFeature( 'shader-f16' ) ) {
  // media precision en shaders
}
