// En el contexto principal, ver todo lo que cruza en ambos sentidos
const w = /* tu instancia de Worker */ null;
if (w) {
  const enviar = w.postMessage.bind(w);
  w.postMessage = (...a) => { console.debug('%c-> worker', 'color:#89b4fa', ...a); return enviar(...a); };
  w.addEventListener('message', e => console.debug('%c<- worker', 'color:#a6e3a1', e.data));
}
