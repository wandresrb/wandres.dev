function destruirEtiqueta( sprite ) {
  sprite.removeFromParent();
  sprite.material.map.dispose();
  sprite.material.dispose();
}
