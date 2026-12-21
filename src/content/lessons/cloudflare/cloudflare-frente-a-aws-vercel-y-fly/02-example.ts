// La comparacion honesta no es por hora de computo, es por peticion completa.
const enModeloDeReloj = (msEspera + msCpu) * gbAsignados * precioGbSegundo;
const enModeloDeCpu = precioPorPeticion + msCpu * precioPorMsCpu;
// Con msEspera = 180 y msCpu = 4, el primer modelo factura la espera 45 veces mas cara.
