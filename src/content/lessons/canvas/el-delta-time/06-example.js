const DT_MAXIMO = 50;                          // milisegundos: unos tres fotogramas a 60 Hz
const dt = Math.min(DT_MAXIMO, ahora - anterior);
