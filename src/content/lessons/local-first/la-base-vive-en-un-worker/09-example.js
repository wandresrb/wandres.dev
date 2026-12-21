// El worker anuncia que existe y con que version habla
self.postMessage({ tipo: 'listo', protocolo: 3, esquema: 17 });

// El cliente no envia nada hasta ese anuncio
const listo = new Promise((resolve) => {
  worker.addEventListener('message', function saludo({ data }) {
    if (data.tipo !== 'listo') return;
    worker.removeEventListener('message', saludo);
    resolve(data);
  });
});
