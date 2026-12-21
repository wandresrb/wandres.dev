const cola = [];
let estado = 'arrancando';

export function pedir(metodo, args) {
  if (estado === 'listo') return enviar(metodo, args);
  if (estado === 'rota') return Promise.reject(new Error('BASE_NO_DISPONIBLE'));
  return new Promise((resolve, reject) => cola.push({ metodo, args, resolve, reject }));
}

function alPasarAListo() {
  estado = 'listo';
  const pendientes = cola.splice(0);           // vaciar antes de reenviar
  for (const p of pendientes) enviar(p.metodo, p.args).then(p.resolve, p.reject);
}
