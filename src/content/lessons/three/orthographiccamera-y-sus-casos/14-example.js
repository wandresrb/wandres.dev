// Cuatro vistas clásicas de editor, todas con la misma OrthographicCamera reposicionada.
const vistas = {
  planta:  { pos: [ 0, 50, 0 ],  up: [ 0, 0, - 1 ] },
  alzado:  { pos: [ 0, 0, 50 ],  up: [ 0, 1, 0 ] },
  perfil:  { pos: [ 50, 0, 0 ],  up: [ 0, 1, 0 ] },
  iso:     { pos: [ 30, 30, 30 ], up: [ 0, 1, 0 ] }
};

function ponerVista( nombre ) {
  const v = vistas[ nombre ];
  camera.up.set( ...v.up );
  camera.position.set( ...v.pos );
  camera.lookAt( 0, 0, 0 );
  camera.updateProjectionMatrix();
}
