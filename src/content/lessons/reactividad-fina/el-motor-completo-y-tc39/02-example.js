// ---------- estado del motor ----------
let Observador = null;
let Duenno = null;
let Lote = null;

const LIMPIO = 0, QUIZA = 1, SUCIO = 2;

// ---------- aristas ----------
function seguir(fuente) {
  if (!Observador) return;
  Observador.fuentes.add(fuente);
  fuente.observadores.add(Observador);
}
function desatar(nodo) {
  for (const f of nodo.fuentes) f.observadores.delete(nodo);
  nodo.fuentes.clear();
}

// ---------- duennos ----------
function registrar(nodo) { if (Duenno) Duenno.hijos.push(nodo); }
function alLimpiar(fn) { if (Duenno) Duenno.limpiezas.push(fn); else fn(); }
function limpiar(nodo) {
  for (const h of nodo.hijos) desechar(h);
  nodo.hijos.length = 0;
  for (const fn of nodo.limpiezas) { try { fn(); } catch (e) { console.error(e); } }
  nodo.limpiezas.length = 0;
}
function desechar(nodo) {
  limpiar(nodo);
  if (nodo.fuentes) desatar(nodo);
  nodo.estado = LIMPIO;
}
function raiz(fn) {
  const nodo = { hijos: [], limpiezas: [], fuentes: null };
  const dA = Duenno, oA = Observador;
  Duenno = nodo; Observador = null;
  try { return fn(() => desechar(nodo)); }
  finally { Duenno = dA; Observador = oA; }
}

// ---------- lote ----------
function lote(fn) {
  if (Lote) return fn();
  const cola = Lote = new Set();
  try { return fn(); }
  finally {
    for (const e of cola) { cola.delete(e); if (e.estado !== LIMPIO) actualizar(e); }
    Lote = null;
  }
}
function planificar(efecto) {
  if (Lote) Lote.add(efecto);
  else lote(() => Lote.add(efecto));
}

// ---------- marcado en dos fases ----------
function marcar(fuente, estado) {
  for (const obs of fuente.observadores) {
    if (obs.estado >= estado) continue;
    const antes = obs.estado;
    obs.estado = estado;
    if (obs.efecto) planificar(obs);
    if (antes === LIMPIO) marcar(obs, QUIZA);
  }
}

// ---------- senal ----------
function senal(inicial, opciones = {}) {
  const nodo = { valor: inicial, observadores: new Set(), iguales: opciones.iguales ?? Object.is };
  const leer = () => { seguir(nodo); return nodo.valor; };
  leer.set = (sig) => {
    const v = typeof sig === 'function' ? sig(nodo.valor) : sig;
    if (nodo.iguales(nodo.valor, v)) return v;
    nodo.valor = v;
    lote(() => marcar(nodo, SUCIO));
    return v;
  };
  return leer;
}

// ---------- computaciones ----------
function crearComputacion(fn, esEfecto, iguales) {
  const nodo = {
    fn, valor: undefined, estado: SUCIO, efecto: esEfecto,
    fuentes: new Set(), observadores: new Set(),
    hijos: [], limpiezas: [], iguales: iguales ?? Object.is,
  };
  registrar(nodo);
  return nodo;
}
function actualizar(nodo) {
  if (nodo.estado === QUIZA) {
    for (const f of nodo.fuentes) {
      if (f.fn) actualizar(f);
      if (nodo.estado === SUCIO) break;
    }
    if (nodo.estado === QUIZA) { nodo.estado = LIMPIO; return; }
  }
  if (nodo.estado !== SUCIO) return;
  limpiar(nodo);
  desatar(nodo);
  const oA = Observador, dA = Duenno;
  Observador = nodo; Duenno = nodo;
  try {
    const v = nodo.fn(nodo.valor);
    if (nodo.efecto) { nodo.valor = v; return; }
    if (!nodo.iguales(nodo.valor, v)) {
      nodo.valor = v;
      for (const o of nodo.observadores) {
        if (o.estado >= SUCIO) continue;
        o.estado = SUCIO;
        if (o.efecto) planificar(o);
      }
    }
  } finally {
    Observador = oA; Duenno = dA;
    nodo.estado = LIMPIO;
  }
}
function memo(fn, opciones = {}) {
  const nodo = crearComputacion(fn, false, opciones.iguales);
  return () => {
    if (nodo.estado !== LIMPIO) actualizar(nodo);
    seguir(nodo);
    return nodo.valor;
  };
}
function efecto(fn) {
  const nodo = crearComputacion(fn, true);
  actualizar(nodo);
  return () => desechar(nodo);
}
function sinSeguir(fn) {
  const a = Observador; Observador = null;
  try { return fn(); } finally { Observador = a; }
}

export { senal, memo, efecto, lote, raiz, alLimpiar, sinSeguir };
