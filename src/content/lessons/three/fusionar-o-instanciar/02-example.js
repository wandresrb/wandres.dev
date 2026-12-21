import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

const base = new THREE.BoxGeometry(1, 1, 1);
const piezas = [];

for (let i = 0; i < 2000; i++) {
  // clone() es obligatorio: applyMatrix4 modifica la geometria in situ
  const g = base.clone();
  g.applyMatrix4(
    new THREE.Matrix4().makeTranslation(
      Math.random() * 100 - 50,
      Math.random() * 100 - 50,
      Math.random() * 100 - 50,
    ),
  );
  piezas.push(g);
}

const fusionada = BufferGeometryUtils.mergeGeometries(piezas);

// Las piezas intermedias ya no sirven para nada y ocupan RAM
for (const g of piezas) g.dispose();
base.dispose();

const malla = new THREE.Mesh(fusionada, new THREE.MeshStandardMaterial());
scene.add(malla);
