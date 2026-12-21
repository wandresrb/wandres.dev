function reactivo(objetivo) {
  const fuentes = new Map();       // una fuente por propiedad
  const fuenteDe = (clave) => {
    let f = fuentes.get(clave);
    if (!f) { f = { observadores: new Set() }; fuentes.set(clave, f); }
    return f;
  };

  return new Proxy(objetivo, {
    get(obj, clave, receptor) {
      seguir(fuenteDe(clave));                    // la lectura teje la arista
      const v = Reflect.get(obj, clave, receptor);
      return typeof v === 'object' && v !== null ? reactivo(v) : v;
    },
    set(obj, clave, valor, receptor) {
      const anterior = obj[clave];
      const ok = Reflect.set(obj, clave, valor, receptor);
      if (ok && !Object.is(anterior, valor)) marcar(fuenteDe(clave), SUCIO);
      return ok;
    },
  });
}
