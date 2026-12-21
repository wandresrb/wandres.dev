// hilo principal: transferir el control del canvas
const lienzo = document.querySelector('#grafico');
const desplazado = lienzo.transferControlToOffscreen();
const trabajador = new Worker(new URL('./dibujo.worker.js', import.meta.url), { type: 'module' });
trabajador.postMessage({ tipo: 'init', lienzo: desplazado }, [desplazado]);
