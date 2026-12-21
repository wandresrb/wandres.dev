function destruirPersonaje( modelo, mixer ) {
  // 1. Parar todo y soltar las cachés del mixer.
  mixer.stopAllAction();
  mixer.uncacheRoot( modelo );

  // 2. Sacar de la escena.
  modelo.removeFromParent();

  // 3. Liberar recursos de GPU.
  const vistos = new Set();
  modelo.traverse( ( o ) => {
    if ( ! o.isMesh ) return;
    o.geometry.dispose();
    const mats = Array.isArray( o.material ) ? o.material : [ o.material ];
    for ( const m of mats ) {
      if ( vistos.has( m ) ) continue;
      vistos.add( m );
      for ( const clave of Object.keys( m ) ) {
        const v = m[ clave ];
        if ( v && v.isTexture ) v.dispose();
      }
      m.dispose();
    }
  } );

  // 4. Quitar listeners que capturen el modelo.
  mixer.removeEventListener( 'finished', alTerminar );
}
