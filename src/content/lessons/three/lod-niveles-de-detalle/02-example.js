import * as THREE from 'three';

const lod = new THREE.LOD();

lod.addLevel( mallaAlta, 0 );      // de 0 a 25 unidades
lod.addLevel( mallaMedia, 25 );    // de 25 a 80
lod.addLevel( mallaBaja, 80 );     // de 80 en adelante
lod.addLevel( impostor, 200 );     // muy lejos: un sprite

lod.position.set( 12, 0, - 30 );
scene.add( lod );
