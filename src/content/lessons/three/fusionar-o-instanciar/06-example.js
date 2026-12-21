import * as THREE from 'three';

const cono = new THREE.ConeGeometry(1, 2);
const caja = new THREE.BoxGeometry(2, 2, 2);
const esfera = new THREE.SphereGeometry(1, 16, 8);

const MAX_INSTANCIAS = 5000;
const MAX_VERTICES = 4096;
const MAX_INDICES = 8192;

const lote = new THREE.BatchedMesh(
  MAX_INSTANCIAS,
  MAX_VERTICES,
  MAX_INDICES,
  new THREE.MeshStandardMaterial(),
);

const ids = [
  lote.addGeometry(cono),
  lote.addGeometry(caja),
  lote.addGeometry(esfera),
];

const m = new THREE.Matrix4();
const rgba = new THREE.Vector4();

for (let i = 0; i < MAX_INSTANCIAS; i++) {
  const instancia = lote.addInstance(ids[i % ids.length]);
  m.makeTranslation(
    Math.random() * 200 - 100,
    Math.random() * 200 - 100,
    Math.random() * 200 - 100,
  );
  lote.setMatrixAt(instancia, m);
  rgba.set(Math.random(), Math.random(), Math.random(), 1);
  lote.setColorAt(instancia, rgba);
}

// Culling y ordenacion por instancia, no por objeto
lote.perObjectFrustumCulled = true;
lote.sortObjects = true;

scene.add(lote);
