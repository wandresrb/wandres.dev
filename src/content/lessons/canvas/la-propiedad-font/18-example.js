function fuenteDisponible(ctx, familia, muestra = 'mmmmmmmmmmlliWWWW') {
  const anterior = ctx.font;
  const medir = f => { ctx.font = `72px ${f}`; return ctx.measureText(muestra).width; };
  const base = { monospace: medir('monospace'), 'sans-serif': medir('sans-serif'),
                 serif: medir('serif') };
  const resultado = Object.entries(base).some(([generica, ancho]) => {
    ctx.font = `72px "${familia}", ${generica}`;
    return ctx.measureText(muestra).width !== ancho;
  });
  ctx.font = anterior;
  return resultado;
}
