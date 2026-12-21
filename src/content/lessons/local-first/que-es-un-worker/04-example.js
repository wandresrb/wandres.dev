// hilo principal: crear el agente y hablarle
const w = new Worker(new URL('./calculo.worker.js', import.meta.url), {
  type: 'module',
  name: 'calculo',
});

w.postMessage({ n: 42 });
w.onmessage = ({ data }) => console.log('resultado', data);
w.onerror = (e) => console.error('el worker murio', e.message);
