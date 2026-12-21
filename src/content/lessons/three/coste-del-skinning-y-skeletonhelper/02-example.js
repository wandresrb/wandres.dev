// Medida directa del coste por cuadro, sin herramientas externas
const inicio = performance.now();
mixer.update( delta );          // esto dispara el movimiento de los huesos
scene.updateMatrixWorld( true ); // y esto propaga las matrices
console.log( 'CPU de animacion:', ( performance.now() - inicio ).toFixed( 2 ), 'ms' );

console.log( 'draw calls:', renderer.info.render.calls );
console.log( 'triangulos:', renderer.info.render.triangles );
console.log( 'texturas vivas:', renderer.info.memory.textures );
