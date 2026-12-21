// Doce meses de un usuario real: el valor se estabiliza, el estado no
let visible = 0, actividad = 0;
for (let mes = 1; mes <= 12; mes++) {
  const escrito = 40_000;
  const borrado = mes <= 3 ? 5_000 : 38_000;   // a partir del cuarto mes, revisa
  visible   += escrito - borrado;
  actividad += escrito + borrado;
}

visible;             // unos 155 mil caracteres: casi plano desde el mes cuatro
actividad;           // unos 900 mil eventos: sigue subiendo cada mes
actividad / visible; // la razon crece de forma indefinida
