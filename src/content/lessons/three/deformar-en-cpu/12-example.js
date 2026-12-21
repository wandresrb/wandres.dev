// Patrón razonable: acumular índices tocados y decidir al final.
const tocados = [];

function deformarZona( indiceInicio, cantidad ) {
  // ...escribir posiciones...
  tocados.push( { start: indiceInicio * 3, count: cantidad * 3 } );
}

function subir() {
  if ( tocados.length > 0 && tocados.length < 32 ) {
    for ( const r of tocados ) pos.addUpdateRange( r.start, r.count );
  }
  // con más de 32 rangos no se declara ninguno: sube el buffer entero
  pos.needsUpdate = true;
  tocados.length = 0;
}
