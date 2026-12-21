const cache = new WeakMap();

function reactivo(objetivo) {
  if (typeof objetivo !== 'object' || objetivo === null) return objetivo;
  const existente = cache.get(objetivo);
  if (existente) return existente;

  const fuentes = new Map();
  const fuenteDe = (clave) => {
    let f = fuentes.get(clave);
    if (!f) { f = { observadores: new Set() }; fuentes.set(clave, f); }
    return f;
  };

  const p = new Proxy(objetivo, {
    get(obj, clave, receptor) {
      seguir(fuenteDe(clave));
      return reactivo(Reflect.get(obj, clave, receptor));   // envuelve al atravesar
    },
    set(obj, clave, valor, receptor) {
      const anterior = obj[clave];
      const bruto = crudo(valor);                            // nunca guardar proxies dentro
      const ok = Reflect.set(obj, clave, bruto, receptor);
      if (ok && !Object.is(anterior, bruto)) marcar(fuenteDe(clave), SUCIO);
      return ok;
    },
  });
  cache.set(objetivo, p);
  return p;
}

const crudos = new WeakMap();
function crudo(v) { return crudos.get(v) ?? v; }
