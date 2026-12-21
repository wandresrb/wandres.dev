const vivas = new Map();   // clave -> { fuente, refs, temporizador }
const GRACIA = 5000;       // ms antes de liberar de verdad

function suscribir(clave, sql, params, oyente) {
  let e = vivas.get(clave);
  if (!e) {
    e = { fuente: db.suscribir(sql, params), refs: 0, temporizador: null };
    vivas.set(clave, e);
  }
  clearTimeout(e.temporizador);            // volvio alguien: cancela la liberacion
  e.refs++;
  e.fuente.escuchar(oyente);

  return () => {
    e.fuente.olvidar(oyente);
    if (--e.refs > 0) return;
    e.temporizador = setTimeout(() => {    // periodo de gracia antes de tirarlo
      e.fuente.cancelar();
      vivas.delete(clave);
    }, GRACIA);
  };
}
