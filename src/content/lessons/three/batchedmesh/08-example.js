lote.setCustomSort( ( lista, camara ) => {
  // lista es un array de { start, count, z } que puedes reordenar in situ
  lista.sort( ( a, b ) => b.z - a.z );
} );
