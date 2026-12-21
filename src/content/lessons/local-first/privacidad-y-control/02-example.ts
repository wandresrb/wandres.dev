// Prueba de soberania: ninguna rama del arranque puede depender de la red.
async function arrancar(ruta: string) {
  const doc = await almacenLocal.abrir(ruta);  // sin red, sin cuenta, sin licencia
  interfaz.montar(doc);                        // el usuario ya puede trabajar

  // Todo lo demas es opcional, posterior y no bloqueante.
  sincronizacion.intentarEnSegundoPlano();
}
