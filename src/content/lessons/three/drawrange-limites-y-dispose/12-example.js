function liberar( raiz ) {
  raiz.traverse( ( objeto ) => {
    if ( objeto.geometry ) objeto.geometry.dispose();

    const mat = objeto.material;
    if ( ! mat ) return;

    for ( const material of Array.isArray( mat ) ? mat : [ mat ] ) {
      for ( const clave of Object.keys( material ) ) {
        const valor = material[ clave ];
        if ( valor && valor.isTexture ) valor.dispose();
      }
      material.dispose();
    }
  } );

  raiz.removeFromParent();
}
