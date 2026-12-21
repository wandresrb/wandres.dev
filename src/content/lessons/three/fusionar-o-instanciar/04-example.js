import * as THREE from 'three';

const geometria = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial();
const CUENTA = 2000;

const malla = new THREE.InstancedMesh(geometria, material, CUENTA);
const m = new THREE.Matrix4();
const color = new THREE.Color();

for (let i = 0; i < CUENTA; i++) {
  m.makeTranslation(
    Math.random() * 100 - 50,
    Math.random() * 100 - 50,
    Math.random() * 100 - 50,
  );
  malla.setMatrixAt(i, m);
  malla.setColorAt(i, color.setHSL(Math.random(), 0.6, 0.5));
}

malla.instanceMatrix.needsUpdate = true;
malla.instanceColor.needsUpdate = true;

// La esfera envolvente se cachea en cuanto se calcula y nadie la actualiza:
// hay que recalcularla a mano tras cada tanda de setMatrixAt.
malla.computeBoundingSphere();

scene.add(malla);
