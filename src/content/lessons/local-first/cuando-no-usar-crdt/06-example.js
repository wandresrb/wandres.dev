// Escritura optimista: la parte entera de la alternativa
const pendientes = await cargarCola();

async function ejecutar(operacion) {
  aplicarEnLaVista(operacion);        // el usuario ve el efecto ya
  pendientes.push(operacion);
  await guardarCola(pendientes);      // sobrevive a un cierre de pestana
  drenar();
}

async function drenar() {
  while (pendientes.length && navigator.onLine) {
    const op = pendientes[0];
    const res = await enviar(op);     // el servidor arbitra y valida
    if (res.rechazada) return revertirEnLaVista(op, res.motivo);
    pendientes.shift();
    await guardarCola(pendientes);
  }
}
