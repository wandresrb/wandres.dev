// Todo esto es UNA sola tarea. Los await no ceden nada al navegador.
button.addEventListener('click', async () => {
  const datos = await Promise.resolve(calcularPesado());   // microtarea
  const otro  = await Promise.resolve(procesar(datos));    // microtarea
  pintar(otro);
});
