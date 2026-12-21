const cielo = new THREE.Mesh(
  new THREE.SphereGeometry( 500, 60, 40 ),
  new THREE.MeshBasicMaterial( { map: panoramica, side: THREE.BackSide } )
);
