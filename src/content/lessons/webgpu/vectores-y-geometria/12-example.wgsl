// v es el vector que va del punto A LA CAMARA (sale de la superficie).
// n es la normal de la superficie.
// El vector de reflexion para muestrear un cubemap de entorno:
let reflejado = reflect(-v, n);      // el signo menos convierte v en incidente
