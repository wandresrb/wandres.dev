// Interceptor de red con registro y resumen
(() => {
  const CLAVE = '__red';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; return; }

  const registro = [];
  const fetchOriginal = window.fetch;
  const abrirOriginal = XMLHttpRequest.prototype.open;
  const enviarOriginal = XMLHttpRequest.prototype.send;

  const anota = (metodo, url, inicio, estado, error) => {
    const fila = { metodo, url: String(url).split('?')[0], ms: Math.round(performance.now() - inicio), estado: estado ?? (error ? 'error' : '') };
    registro.push(fila);
    console.debug(`%c${metodo}%c ${fila.estado} ${fila.ms}ms ${fila.url}`,
      `background:${error ? '#f38ba8' : '#89b4fa'};color:#11111b;padding:1px 5px;border-radius:3px`, '');
  };

  window.fetch = function (recurso, opciones = {}) {
    const url = recurso instanceof Request ? recurso.url : recurso;
    const metodo = (opciones.method || (recurso instanceof Request ? recurso.method : 'GET')).toUpperCase();
    const inicio = performance.now();
    return fetchOriginal.apply(this, arguments)
      .then(r => { anota(metodo, url, inicio, r.status); return r; })
      .catch(e => { anota(metodo, url, inicio, null, e); throw e; });
  };

  XMLHttpRequest.prototype.open = function (metodo, url) {
    this.__info = { metodo: String(metodo).toUpperCase(), url };
    return abrirOriginal.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    const inicio = performance.now();
    this.addEventListener('loadend', () => anota(this.__info.metodo, this.__info.url, inicio, this.status));
    return enviarOriginal.apply(this, arguments);
  };

  globalThis[CLAVE] = () => {
    window.fetch = fetchOriginal;
    XMLHttpRequest.prototype.open = abrirOriginal;
    XMLHttpRequest.prototype.send = enviarOriginal;
    console.table(registro);
    const porUrl = {};
    registro.forEach(r => { porUrl[r.url] = (porUrl[r.url] || 0) + 1; });
    const repetidas = Object.entries(porUrl).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
    if (repetidas.length) console.warn('URLs pedidas mas de una vez:', Object.fromEntries(repetidas));
  };
  console.log('interceptor de red activo; vuelve a ejecutar para pararlo y ver el resumen');
})();
