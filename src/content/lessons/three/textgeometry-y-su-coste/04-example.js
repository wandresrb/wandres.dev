function medir( geometry, etiqueta ) {
  const v = geometry.attributes.position.count;
  const indexada = geometry.index !== null;
  const triangulos = indexada ? geometry.index.count / 3 : v / 3;
  const bytes = Object.values( geometry.attributes )
    .reduce( ( t, a ) => t + a.array.byteLength, 0 );
  console.log( etiqueta, {
    vertices: v,
    triangulos,
    indexada,
    kilobytes: ( bytes / 1024 ).toFixed( 1 ),
  } );
}

medir( geometry, 'NIVEL DIOS' );
