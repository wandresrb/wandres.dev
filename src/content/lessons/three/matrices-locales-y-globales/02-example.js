import * as THREE from 'three';

const scene = new THREE.Scene();
const grupo = new THREE.Group();
const hijo = new THREE.Object3D();
grupo.add(hijo);
scene.add(grupo);

grupo.position.set(5, 0, 0);
hijo.position.set(0, 2, 0);

const p = new THREE.Vector3();

// Antes de actualizar, la matriz de mundo sigue siendo la identidad.
p.setFromMatrixPosition(hijo.matrixWorld);
console.log('sin actualizar:', p.toArray());        // (0, 0, 0)

scene.updateMatrixWorld(true);
p.setFromMatrixPosition(hijo.matrixWorld);
console.log('tras actualizar:', p.toArray());        // (5, 2, 0)
