const _mundo = new THREE.Vector3();

function actualizarEscala( sprite, camara, base, minimo = 0.35 ) {
  sprite.getWorldPosition( _mundo );
  const d = _mundo.distanceTo( camara.position );
  const k = Math.max( minimo, Math.min( 1, 12 / d ) );
  sprite.scale.set( base.x * k, base.y * k, 1 );
}
