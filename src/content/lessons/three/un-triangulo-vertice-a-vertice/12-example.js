import * as THREE from 'three';

function rejilla( ancho, fondo, segX, segZ ) {
  const posiciones = [];
  const normales = [];
  const uvs = [];
  const indices = [];

  // Primer par de bucles: los vértices, incluyendo la fila y la columna de cierre.
  for ( let iz = 0; iz <= segZ; iz ++ ) {
    const v = iz / segZ;
    for ( let ix = 0; ix <= segX; ix ++ ) {
      const u = ix / segX;
      posiciones.push( ( u - 0.5 ) * ancho, 0, ( v - 0.5 ) * fondo );
      normales.push( 0, 1, 0 );
      uvs.push( u, 1 - v );
    }
  }

  // Segundo par: las celdas, dos triángulos cada una.
  const porFila = segX + 1;
  for ( let iz = 0; iz < segZ; iz ++ ) {
    for ( let ix = 0; ix < segX; ix ++ ) {
      const a = iz * porFila + ix;
      const b = a + 1;
      const c = a + porFila;
      const d = c + 1;
      indices.push( a, c, b );
      indices.push( b, c, d );
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute( 'position', new THREE.Float32BufferAttribute( posiciones, 3 ) );
  geometria.setAttribute( 'normal', new THREE.Float32BufferAttribute( normales, 3 ) );
  geometria.setAttribute( 'uv', new THREE.Float32BufferAttribute( uvs, 2 ) );
  geometria.setIndex( indices );
  geometria.computeBoundingSphere();

  return geometria;
}

const suelo = new THREE.Mesh(
  rejilla( 20, 20, 40, 40 ),
  new THREE.MeshStandardMaterial( { color: 0x89b4fa } )
);
scene.add( suelo );
