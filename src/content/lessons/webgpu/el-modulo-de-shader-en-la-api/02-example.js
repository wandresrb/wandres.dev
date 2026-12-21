const modulo = device.createShaderModule({
  label: 'gbuffer opaco',
  code: fuenteConUnErrorDeSintaxis,
});
// modulo no es null. No se ha lanzado nada. El error viaja por otro canal.
