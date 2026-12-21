// MAL: se calcula una vez en el cuerpo y muere ahí
const totalMuerto = props.base * (1 + props.iva);
// BIEN: la derivación se reevalúa con cada cambio de las fuentes
const total = createMemo(() => props.base * (1 + props.iva));
