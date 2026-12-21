const C_VACIO_KM_S = 299792.458;  // constante fisica, no una medida de red
const INDICE_FIBRA = 1.47;        // orden de magnitud del silice monomodo
const V_FIBRA = C_VACIO_KM_S / INDICE_FIBRA;  // unos 204 000 km por segundo

// Suelo teorico de ida y vuelta, en milisegundos, para una distancia recta
const sueloRTT = (km) => (2 * km / V_FIBRA) * 1000;
