// PELIGRO: mismo texto fuente, comportamiento distinto según `modo`.
function parche( modo ) {
  return ( shader ) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.y += ${ modo === 'alto' ? '2.0' : '0.5' };`
    );
  };
}

materialA.onBeforeCompile = parche( 'alto' );
materialB.onBeforeCompile = parche( 'bajo' );
// Los dos comparten programa. Uno de los dos está mal.
