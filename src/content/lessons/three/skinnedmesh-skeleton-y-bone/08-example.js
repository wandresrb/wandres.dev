import * as THREE from 'three';

const ALTURA = 4;
const HUESOS = 5;
const SEGMENTOS = 24;   // divisiones a lo largo del eje: la resolucion de la deformacion

const geometry = new THREE.CylinderGeometry( 0.35, 0.35, ALTURA, 16, SEGMENTOS, true );
geometry.translate( 0, ALTURA / 2, 0 );   // base en y = 0, como los huesos

// 1. La cadena de huesos, cada uno hijo del anterior
const bones = [];
let padre = null;
const paso = ALTURA / ( HUESOS - 1 );

for ( let i = 0; i < HUESOS; i ++ ) {
  const bone = new THREE.Bone();
  bone.position.y = i === 0 ? 0 : paso;   // posicion LOCAL respecto del padre
  if ( padre !== null ) padre.add( bone );
  bones.push( bone );
  padre = bone;
}

// 2. Pesos: cada vertice se reparte entre los dos huesos que lo rodean
const posicion = geometry.attributes.position;
const indices = [];
const pesos = [];

for ( let i = 0; i < posicion.count; i ++ ) {
  const t = posicion.getY( i ) / paso;                    // en que tramo cae
  const inferior = Math.min( Math.floor( t ), HUESOS - 2 );
  const w = t - inferior;                                 // 0 abajo, 1 arriba
  indices.push( inferior, inferior + 1, 0, 0 );
  pesos.push( 1 - w, w, 0, 0 );
}

geometry.setAttribute( 'skinIndex', new THREE.Uint16BufferAttribute( indices, 4 ) );
geometry.setAttribute( 'skinWeight', new THREE.Float32BufferAttribute( pesos, 4 ) );

// 3. Malla, esqueleto y enlace, en este orden
const material = new THREE.MeshStandardMaterial( { roughness: 0.6, metalness: 0.1 } );
const mesh = new THREE.SkinnedMesh( geometry, material );
const skeleton = new THREE.Skeleton( bones );

mesh.add( bones[ 0 ] );    // el hueso raiz entra en el grafo colgando de la malla
mesh.bind( skeleton );     // sin bindMatrix: usa mesh.matrixWorld y calcula las inversas

scene.add( mesh );

// 4. Animar es mover huesos, nada mas
const reloj = new THREE.Timer();
reloj.connect( document );

function tick( tiempo ) {
  reloj.update( tiempo );
  const t = reloj.getElapsed();
  for ( let i = 1; i < bones.length; i ++ ) {
    bones[ i ].rotation.z = Math.sin( t * 1.5 + i * 0.6 ) * 0.35;
  }
  renderer.render( scene, camera );
  requestAnimationFrame( tick );
}
tick();
