/**
 * Sustituye `ancla` por `reemplazo` exigiendo exactamente una ocurrencia.
 * Lanza si no aparece o si aparece mas de una vez.
 */
function inyectar( fuente, ancla, reemplazo, etiqueta ) {

  const partes = fuente.split( ancla );

  if ( partes.length === 1 ) {
    throw new Error(
      `[shader:${etiqueta}] ancla no encontrada: ${JSON.stringify( ancla )}. ` +
      `Three.js ha cambiado el shader; revisa el chunk.`
    );
  }

  if ( partes.length > 2 ) {
    throw new Error(
      `[shader:${etiqueta}] ancla ambigua: ${partes.length - 1} ocurrencias de ` +
      `${JSON.stringify( ancla )}. Usa un ancla mas larga.`
    );
  }

  return partes[ 0 ] + reemplazo + partes[ 1 ];

}
