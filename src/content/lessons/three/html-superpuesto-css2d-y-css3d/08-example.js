const _ndc = new THREE.Vector3();

function fueraDePantalla( objeto, camara, margen = 1.2 ) {
  objeto.getWorldPosition( _ndc ).project( camara );
  return Math.abs( _ndc.x ) > margen || Math.abs( _ndc.y ) > margen;
}
// y despues: etiqueta.visible = ! fueraDePantalla( etiqueta, camera );
