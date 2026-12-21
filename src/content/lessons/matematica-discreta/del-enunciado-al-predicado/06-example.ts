const umbral = 3
const p = (x: number) => x > umbral // x ligada por el parametro
const q = (y: number) => y > umbral // exactamente la misma funcion

// umbral es libre dentro del cuerpo: su valor viene del entorno.
// Renombrarlo solo aqui dentro rompe la funcion.
