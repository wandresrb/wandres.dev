import * as THREE from 'three';

const malla = new THREE.Mesh( geometria, material );
malla.frustumCulled = false;   // se dibuja siempre, caiga donde caiga
