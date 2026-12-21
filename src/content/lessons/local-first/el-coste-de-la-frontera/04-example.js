// suelo de latencia: coste de una travesia vacia de ida y vuelta
const N = 5000;
let n = 0;
const t0 = performance.now();

worker.onmessage = () => {
  if (++n === N) {
    const media = (performance.now() - t0) / N;
    console.log('ida y vuelta media', media.toFixed(3), 'ms');
    return;
  }
  worker.postMessage(0);
};
worker.postMessage(0);
