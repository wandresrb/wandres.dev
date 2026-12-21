const caja = new THREE.Box3();
const centro = new THREE.Vector3();
const tamano = new THREE.Vector3();

// Importante: actualizar matrices antes, si acabas de mover algo.
modelo.updateWorldMatrix( true, true );

caja.setFromObject( modelo );
caja.getCenter( centro );
caja.getSize( tamano );
