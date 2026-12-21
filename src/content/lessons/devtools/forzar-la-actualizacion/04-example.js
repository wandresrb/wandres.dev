// En la pagina: detectar la version en espera y ofrecer la actualizacion
async function vigilarActualizaciones(registro, alHaberActualizacion) {
  // 1. Si ya hay una esperando al cargar, avisar
  if (registro.waiting) alHaberActualizacion(registro.waiting);

  // 2. Si aparece una nueva mientras la pagina esta abierta
  registro.addEventListener('updatefound', () => {
    const nuevo = registro.installing;
    nuevo?.addEventListener('statechange', () => {
      if (nuevo.state === 'installed' && navigator.serviceWorker.controller) {
        alHaberActualizacion(nuevo);
      }
    });
  });

  // 3. Comprobar periodicamente si hay version nueva en el servidor
  setInterval(() => registro.update().catch(() => {}), 60 * 60 * 1000);
}

function mostrarAvisoDeActualizacion(workerEnEspera) {
  const aviso = document.createElement('div');
  aviso.setAttribute('role', 'status');
  aviso.style.cssText =
    'position:fixed;inset:auto 16px 16px auto;padding:12px 16px;' +
    'background:#89b4fa;color:#11111b;border-radius:10px;font:14px system-ui';
  aviso.innerHTML = 'Hay una version nueva. <button id="recargar-app">Actualizar</button>';
  document.body.append(aviso);

  aviso.querySelector('#recargar-app').onclick = () => {
    // Cuando el nuevo tome el control, recargamos una sola vez
    let recargado = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (recargado) return;
      recargado = true;
      location.reload();
    });
    // Pedir al worker en espera que se active
    workerEnEspera.postMessage({ tipo: 'SALTAR_ESPERA' });
  };
}

// En el service worker, el otro extremo del mensaje:
// self.addEventListener('message', (e) => {
//   if (e.data?.tipo === 'SALTAR_ESPERA') self.skipWaiting();
// });

// Uso completo
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => vigilarActualizaciones(reg, mostrarAvisoDeActualizacion))
    .catch(e => console.warn('No se pudo registrar el worker:', e));
}
