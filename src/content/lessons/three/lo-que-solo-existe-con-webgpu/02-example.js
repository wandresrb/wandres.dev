import { WebGPURenderer } from 'three/webgpu';
import { Fn, instancedArray, instanceIndex, vec3, deltaTime } from 'three/tsl';

const CUENTA = 100000;

const posiciones = instancedArray( CUENTA, 'vec3' );
const velocidades = instancedArray( CUENTA, 'vec3' );

const actualizar = Fn( () => {

  const p = posiciones.element( instanceIndex );
  const v = velocidades.element( instanceIndex );

  v.addAssign( vec3( 0, -9.8, 0 ).mul( deltaTime ) );
  p.addAssign( v.mul( deltaTime ) );

} )().compute( CUENTA );

// En el bucle:
renderer.compute( actualizar );
renderer.render( escena, camara );
