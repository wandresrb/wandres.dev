// Dependencia dinamica: el grafo cambia segun que rama se ejecute
const vista = createMemo(() => (modoDetalle() ? detalle() : resumen()));
// Cuando modoDetalle es falso, este memo ni siquiera depende de detalle
