// Lo que el microbenchmark demuestra:
//   la version perezosa asigna 0 bytes por operacion frente a 4800 de la ansiosa
// Lo que NO demuestra:
//   que cambiarla mejore la latencia del servicio, porque quiza esa ruta
//   representa el 0.2 por ciento del tiempo total y esta dominada por la red
