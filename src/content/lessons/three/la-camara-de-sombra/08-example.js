const sol = new THREE.DirectionalLight( 0xffffff, 3 );
sol.position.set( 8, 12, 6 );
sol.castShadow = true;

// Abrazar la escena: si todo cabe en un cubo de 20 unidades centrado
// en el origen, la diagonal proyectada nunca supera 14.2 por lado.
const s = 15;
sol.shadow.camera.left   = -s;
sol.shadow.camera.right  =  s;
sol.shadow.camera.top    =  s;
sol.shadow.camera.bottom = -s;
sol.shadow.camera.near   = 1;
sol.shadow.camera.far    = 40;
sol.shadow.mapSize.set( 2048, 2048 );

// Obligatorio tras tocar el frustum de una camara ortografica.
sol.shadow.camera.updateProjectionMatrix();
scene.add( sol );
