const geometry = new THREE.PlaneGeometry( 20, 20, 256, 256 );
const mesh = new THREE.Mesh( geometry, material );
mesh.rotation.x = -Math.PI / 2;
