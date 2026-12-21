// Skybox: la dirección es la del rayo de cámara al fragmento.
let dirCielo = normalize(entrada.posMundo - camara.posicion);

// Reflejo especular: la dirección es la reflejada sobre la normal.
let vista = normalize(entrada.posMundo - camara.posicion);
let dirReflejo = reflect(vista, normalize(entrada.normal));
let reflejo = textureSample(cielo, smp, dirReflejo);
