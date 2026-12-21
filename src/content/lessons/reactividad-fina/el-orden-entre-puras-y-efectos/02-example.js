const Puras = [];
const Efectos = [];

function planificar(nodo) {
  if (nodo.efecto) Efectos.push(nodo);
  else Puras.push(nodo);
}

function vaciar() {
  for (let i = 0; i < Puras.length; i++) actualizar(Puras[i]);   // primero las derivaciones
  Puras.length = 0;
  for (let i = 0; i < Efectos.length; i++) actualizar(Efectos[i]); // luego los efectos
  Efectos.length = 0;
}
