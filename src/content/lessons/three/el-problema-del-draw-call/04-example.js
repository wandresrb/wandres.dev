let acumulado = 0;
let frames = 0;

renderer.setAnimationLoop( () => {
  const t0 = performance.now();
  renderer.render( scene, camera );
  acumulado += performance.now() - t0;

  if ( ++ frames === 60 ) {
    console.log(
      ( acumulado / 60 ).toFixed( 2 ), 'ms de CPU |',
      renderer.info.render.calls, 'llamadas |',
      renderer.info.render.triangles, 'triángulos'
    );
    acumulado = 0;
    frames = 0;
  }
} );
