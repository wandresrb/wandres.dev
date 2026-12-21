// pagina.js
const compartido = new SharedWorker('/datos.js', { name: 'db', type: 'module' });

compartido.port.addEventListener('message', (e) => aplicar(e.data));
compartido.port.start();   // OBLIGATORIO al usar addEventListener

compartido.port.postMessage({ tipo: 'consulta', id: 7 });
compartido.onerror = (e) => reportar('fallo del worker compartido', e);
