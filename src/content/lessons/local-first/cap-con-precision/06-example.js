async function ejecutar(operacion) {
  if (modo === "particion" && operacion.requiereInvariantesGlobales) {
    // No la rechazamos: la registramos como intencion, que es revocable.
    await registrarIntencion(operacion);
    return { estado: "pendiente", revocable: true };
  }
  // Lo que converge por diseno se aplica igual en los dos modos.
  await aplicarLocalmente(operacion);
  return { estado: "aplicada", revocable: false };
}
