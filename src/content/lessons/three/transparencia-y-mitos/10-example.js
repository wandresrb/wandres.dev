import * as THREE from 'three';

function cristalDosPasadas(geometria, parametros = {}) {
  const grupo = new THREE.Group();

  const base = {
    color: 0x99ccff,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    roughness: 0.05,
    metalness: 0,
    ...parametros,
  };

  const traseras = new THREE.Mesh(
    geometria,
    new THREE.MeshStandardMaterial({ ...base, side: THREE.BackSide }),
  );
  traseras.renderOrder = 0;

  const delanteras = new THREE.Mesh(
    geometria,
    new THREE.MeshStandardMaterial({ ...base, side: THREE.FrontSide }),
  );
  delanteras.renderOrder = 1;

  grupo.add(traseras, delanteras);
  return grupo;
}

const botella = cristalDosPasadas(new THREE.SphereGeometry(1, 48, 32));
scene.add(botella);
