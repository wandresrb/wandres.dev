import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const fuente = await new FontLoader().loadAsync( '/fonts/helvetiker_regular.typeface.json' );

const geometria = new TextGeometry( 'Nivel dios', {
  font: fuente,
  size: 1,
  depth: 0.2,
  curveSegments: 6,
  bevelEnabled: true,
  bevelThickness: 0.02,
  bevelSize: 0.015,
  bevelSegments: 1
} );
geometria.center();   // el texto se genera desde el origen hacia la derecha

const texto = new THREE.Mesh( geometria, new THREE.MeshStandardMaterial( { color: 0xf9e2af } ) );
scene.add( texto );
