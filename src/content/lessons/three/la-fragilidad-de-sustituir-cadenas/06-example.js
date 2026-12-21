function exigirIdentificador( fuente, ident, etiqueta ) {
  if ( ! fuente.includes( ident ) ) {
    throw new Error( `[shader:${etiqueta}] el identificador "${ident}" ya no existe en el shader.` );
  }
}

// Antes de inyectar codigo que use vMapUv:
exigirIdentificador( shader.fragmentShader, 'vMapUv', 'tinte' );
