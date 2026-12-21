import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

function muestrearSuperficie( mesh, cantidad ) {
  const muestreador = new MeshSurfaceSampler( mesh ).build();
  const posiciones = new Float32Array( cantidad * 3 );
  const normales = new Float32Array( cantidad * 3 );
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for ( let i = 0; i < cantidad; i ++ ) {
    muestreador.sample( p, n );
    posiciones.set( [ p.x, p.y, p.z ], i * 3 );
    normales.set( [ n.x, n.y, n.z ], i * 3 );
  }
  return { posiciones, normales };
}

const CANTIDAD = 40000;
const a = muestrearSuperficie( mallaA, CANTIDAD );
const b = muestrearSuperficie( mallaB, CANTIDAD );

const geometry = new THREE.BufferGeometry();
geometry.setAttribute( 'position', new THREE.BufferAttribute( a.posiciones, 3 ) );
geometry.setAttribute( 'aDestino', new THREE.BufferAttribute( b.posiciones, 3 ) );
