controls.enableDamping = false;
controls.addEventListener( 'change', () => renderer.render( scene, camera ) );
renderer.render( scene, camera );   // primer dibujado
