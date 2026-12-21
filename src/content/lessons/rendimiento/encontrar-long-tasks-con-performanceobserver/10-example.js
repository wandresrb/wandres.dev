const MUESTREO = 0.1;
const instrumentar = Math.random() < MUESTREO;
if (instrumentar) arrancarObservador();
