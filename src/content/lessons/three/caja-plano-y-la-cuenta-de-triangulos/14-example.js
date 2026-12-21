// Opción A: girar la malla. La geometría sigue en el plano XY.
const suelo = new THREE.Mesh( new THREE.PlaneGeometry( 20, 20 ), material );
suelo.rotation.x = - Math.PI / 2;

// Opción B: girar la geometría. Los vértices se reescriben una vez.
const g = new THREE.PlaneGeometry( 20, 20 );
g.rotateX( - Math.PI / 2 );
const suelo2 = new THREE.Mesh( g, material );
