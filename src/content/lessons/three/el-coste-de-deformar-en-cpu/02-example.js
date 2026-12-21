const marcas = { deformar: 0, normales: 0, esfera: 0 };

function frame( t ) {
  let m = performance.now();
  deformar( t );
  marcas.deformar = performance.now() - m;

  m = performance.now();
  geometria.computeVertexNormals();
  marcas.normales = performance.now() - m;

  m = performance.now();
  geometria.computeBoundingSphere();
  marcas.esfera = performance.now() - m;

  renderer.render( scene, camera );
}
