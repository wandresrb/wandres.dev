// calculo.worker.js: aqui no hay window; el objeto global es self
self.onmessage = ({ data }) => {
  const t0 = performance.now();
  const r = fib(data.n);            // bloquear aqui no molesta a nadie
  self.postMessage({ r, ms: performance.now() - t0 });
};

function fib(n) {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
