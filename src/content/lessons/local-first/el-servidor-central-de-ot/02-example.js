// Cliente: mantiene su buffer pendiente y la revision del servidor que ya vio
let revisionServidor = 0;
let pendientes = []; // operaciones locales aun sin confirmar

function alRecibirDelServidor(opRemota) {
  let op = opRemota;
  const nuevasPendientes = [];
  for (const local of pendientes) {
    nuevasPendientes.push(transformar(local, op)); // reubico lo mio
    op = transformar(op, local);                   // y lo suyo frente a lo mio
  }
  pendientes = nuevasPendientes;
  revisionServidor += 1;
  aplicarLocalmente(op);
}
