const geometria = new THREE.ExtrudeGeometry( forma, {
  depth: 0.4,
  curveSegments: 16,
  steps: 1,
  bevelEnabled: true,
  bevelThickness: 0.05,
  bevelSize: 0.05,
  bevelOffset: 0,
  bevelSegments: 3
} );
geometria.center();   // ExtrudeGeometry no centra nada por su cuenta
