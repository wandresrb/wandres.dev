// Atenuacion suave de una luz con radio.
let d = distance(p, luz.posicion);
let atenuacion = 1.0 - smoothstep(luz.radio * 0.7, luz.radio, d);
