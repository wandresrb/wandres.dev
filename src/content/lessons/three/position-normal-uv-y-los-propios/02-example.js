import * as THREE from 'three';

const geometria = new THREE.BoxGeometry( 1, 1, 1 );
// Un segundo juego de UVs: aquí, una copia del primero.
geometria.setAttribute( 'uv1', geometria.attributes.uv.clone() );

const material = new THREE.MeshStandardMaterial( { map: colorMap, aoMap: oclusionMap } );
material.aoMap.channel = 1;   // este mapa lee uv1 en lugar de uv
