// Lo que escribes:
<span class={activo() ? "on" : "off"}>{contador()}</span>

// Lo que el compilador genera, conceptualmente: un clon del elemento
// mas un efecto fino por cada binding reactivo, cada uno atado a su punto:
const el = plantilla();   // clona el span una sola vez, sin reactividad
createRenderEffect(() => setAttribute(el, "class", activo() ? "on" : "off"));
createRenderEffect(() => (el.firstChild.data = contador()));
