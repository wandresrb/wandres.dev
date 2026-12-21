const anchos = new Map();
function anchoDe(texto, fuente) {
  const clave = fuente + '|' + texto;
  let a = anchos.get(clave);
  if (a === undefined) {
    if (ctx.font !== fuente) ctx.font = fuente;
    a = ctx.measureText(texto).width;
    anchos.set(clave, a);
  }
  return a;
}
