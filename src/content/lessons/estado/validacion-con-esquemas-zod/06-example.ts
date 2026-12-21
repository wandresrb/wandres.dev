function validar(valores: unknown) {
  const resultado = esquema.safeParse(valores);
  if (resultado.success) return { valido: true, errores: {} };

  // flatten reduce la lista de issues a un mapa campo -> mensajes
  const { fieldErrors } = resultado.error.flatten();
  return { valido: false, errores: fieldErrors };
}
