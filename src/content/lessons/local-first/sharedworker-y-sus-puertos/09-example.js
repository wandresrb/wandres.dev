export function crearCanalDeDatos() {
  if (typeof SharedWorker !== 'undefined') {
    try {
      const s = new SharedWorker('/datos.js', { name: 'db', type: 'module' });
      s.port.start();
      return envolverPuerto(s.port);
    } catch {
      // algunos entornos lo exponen y fallan al construirlo
    }
  }
  return arrancarPatronDeLiderConWorkerDedicado();   // leccion 5 de este nivel
}
