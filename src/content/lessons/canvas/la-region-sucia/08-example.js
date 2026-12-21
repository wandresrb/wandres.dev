const region = new RegionSucia();
const dpr = window.devicePixelRatio || 1;
let redibujarTodo = true;

function marcar(o) {                            // llamar al cambiar cualquier objeto
  o.sucio = true;
}

function marco() {
  region.reiniciar();
  let margenMax = 0;

  for (const id of escena.orden) {
    const o = escena.porId.get(id);
    if (!o.sucio) continue;
    if (o.cajaPrevia) region.anadirCaja(o.cajaPrevia);   // donde estaba
    const caja = cajaDe(o);
    region.anadirCaja(caja);                             // donde esta
    margenMax = Math.max(margenMax, margenDe(o));
    o.cajaPrevia = caja;
    o.sucio = false;
  }

  if (redibujarTodo) {
    dibujarTodo(ctx, escena);
    redibujarTodo = false;
  } else if (!region.vacia) {
    region.expandir(margenMax);
    const r = region.cerrar(ancho, alto, dpr);
    if (r) {
      const proporcion = (r.ancho * r.alto) / (ancho * alto);
      if (proporcion > 0.6) dibujarTodo(ctx, escena);    // ya no compensa
      else dibujarRegion(ctx, escena, r);
      ultimaRegion = r;                                  // para la depuracion
    }
  }
  requestAnimationFrame(marco);
}
