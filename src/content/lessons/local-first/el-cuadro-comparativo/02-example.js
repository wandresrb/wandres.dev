// La medida que ordena el campo, y que casi nadie hace: metadatos antes y despues de comprimir
async function perfil(estructura, texto) {
  const crudo = serializar(estructura);
  const comprimido = await comprimir(crudo);       // compresion de proposito general
  return {
    porCaracterCrudo: crudo.byteLength / texto.length,
    porCaracterComprimido: comprimido.byteLength / texto.length,
    factor: crudo.byteLength / comprimido.byteLength   // aqui esta el veredicto
  };
}
