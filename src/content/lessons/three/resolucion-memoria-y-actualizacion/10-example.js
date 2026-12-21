modelo.traverse( ( obj ) => {
  if ( ! obj.isMesh ) return;
  obj.receiveShadow = true;
  // Solo proyectan sombra los objetos por encima de cierto tamano.
  obj.geometry.computeBoundingSphere();
  obj.castShadow = obj.geometry.boundingSphere.radius > 0.25;
} );
