const geometria = new THREE.CylinderGeometry(0.05, 0.05, 0.2, 32)
  .translate(0, 0.1, 0);   // el pivote en la base, no en el centro

function alSeleccionar() {
  if (!reticula.visible) return;
  const objeto = new THREE.Mesh(
    geometria,
    new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff }),
  );
  // decompose extrae posicion, rotacion y escala de la matriz de la retícula
  reticula.matrix.decompose(objeto.position, objeto.quaternion, objeto.scale);
  scene.add(objeto);
}

renderer.xr.getController(0).addEventListener('select', alSeleccionar);
