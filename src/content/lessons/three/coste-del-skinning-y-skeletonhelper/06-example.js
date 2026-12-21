// A) Esfera manual generosa, calculada una vez. Casi siempre la respuesta.
mesh.geometry.computeBoundingSphere();
mesh.geometry.boundingSphere.radius *= 1.6;

// B) Recalcular cada N cuadros, no cada cuadro.
let contador = 0;
function tick() {
  if ( ( contador ++ % 10 ) === 0 ) mesh.computeBoundingSphere();
  ...
}

// C) Renunciar al culling de este objeto. Correcto si siempre esta en pantalla.
mesh.frustumCulled = false;
