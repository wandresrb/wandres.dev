import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const font = await new FontLoader().loadAsync(
  '/fonts/helvetiker_regular.typeface.json'
);

const geometry = new TextGeometry( 'NIVEL DIOS', {
  font,
  size: 1,             // altura de la caja de mayusculas, en unidades de mundo
  depth: 0.2,          // extrusion; se llamaba height antes de r163
  curveSegments: 4,    // el parametro que mas manda en el coste
  bevelEnabled: true,
  bevelThickness: 0.02,
  bevelSize: 0.015,
  bevelOffset: 0,
  bevelSegments: 2,
} );

geometry.center();   // TextGeometry nace con la esquina inferior izquierda en el origen

const mesh = new THREE.Mesh(
  geometry,
  new THREE.MeshStandardMaterial( { roughness: 0.35, metalness: 0.6 } )
);
scene.add( mesh );
