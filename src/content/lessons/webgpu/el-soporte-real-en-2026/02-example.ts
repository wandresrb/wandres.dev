const adapter = await navigator.gpu?.requestAdapter();

if (!adapter) {
  // Ni WebGPU ni adaptador. Es un resultado esperado, no un fallo.
  usarRutaDeReserva('sin-adaptador');
} else if (adapter.info.isFallbackAdapter) {
  // Hay adaptador, pero es de reserva: probablemente por software.
  usarRutaDeReserva('adaptador-de-reserva');
} else {
  arrancarWebGPU(adapter);
}
