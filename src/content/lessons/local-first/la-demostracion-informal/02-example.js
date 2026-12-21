// El estado de una replica es un pliegue sobre lo entregado, en el orden que sea
const estadoDe = (entregado) => entregado.reduce(join, MINIMO);

// La tesis, dicha en codigo: dos ordenaciones cualesquiera del mismo conjunto
// producen estados iguales, y repetir elementos tampoco cambia nada.
