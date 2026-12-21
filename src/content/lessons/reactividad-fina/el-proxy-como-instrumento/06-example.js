const CLAVES = Symbol('iteracion');

const trampas = {
  get(obj, clave, receptor) { /* ... */ },
  set(obj, clave, valor, receptor) {
    const esNueva = !Object.prototype.hasOwnProperty.call(obj, clave);
    const anterior = obj[clave];
    const ok = Reflect.set(obj, clave, valor, receptor);
    if (!ok) return false;
    if (esNueva) marcar(fuenteDe(CLAVES), SUCIO);
    else if (!Object.is(anterior, valor)) marcar(fuenteDe(clave), SUCIO);
    return true;
  },
  has(obj, clave) { seguir(fuenteDe(clave)); return Reflect.has(obj, clave); },
  deleteProperty(obj, clave) {
    const existia = Object.prototype.hasOwnProperty.call(obj, clave);
    const ok = Reflect.deleteProperty(obj, clave);
    if (ok && existia) { marcar(fuenteDe(clave), SUCIO); marcar(fuenteDe(CLAVES), SUCIO); }
    return ok;
  },
  ownKeys(obj) { seguir(fuenteDe(CLAVES)); return Reflect.ownKeys(obj); },
};
