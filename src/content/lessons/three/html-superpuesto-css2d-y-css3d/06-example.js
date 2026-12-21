const rayo = new THREE.Raycaster();
const _mundo = new THREE.Vector3();
const _dir = new THREE.Vector3();

function actualizarOclusion( etiqueta, obstaculos, camara ) {
  etiqueta.getWorldPosition( _mundo );
  _dir.copy( _mundo ).sub( camara.position );

  const distancia = _dir.length();
  rayo.set( camara.position, _dir.normalize() );
  rayo.near = 0;
  rayo.far = distancia - 0.02;   // no queremos chocar con el propio punto

  const tapada = rayo.intersectObjects( obstaculos, true ).length > 0;
  etiqueta.element.style.opacity = tapada ? '0' : '1';
  etiqueta.element.style.pointerEvents = tapada ? 'none' : 'auto';
}
