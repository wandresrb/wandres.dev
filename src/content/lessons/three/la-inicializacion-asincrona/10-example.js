const renderer = new THREE.WebGPURenderer( { antialias: true } );
document.body.appendChild( renderer.domElement );

await renderer.init();

function dibujar() {
  renderer.render( escena, camara );
}

controles.addEventListener( 'change', dibujar );
addEventListener( 'resize', () => {
  renderer.setSize( innerWidth, innerHeight );
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  dibujar();
} );

dibujar();
