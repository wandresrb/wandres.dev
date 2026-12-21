// Solo en desarrollo: registra quien crea geometrias y no las libera
const vivas = new Set();
const crearOriginal = THREE.BufferGeometry.prototype.dispose;

THREE.BufferGeometry.prototype.dispose = function () {
  vivas.delete(this);
  return crearOriginal.call(this);
};

// Marcar en el momento de creacion es mas util con la traza de pila
function marcar(g, etiqueta) {
  g.userData.origen = etiqueta;
  vivas.add(g);
  return g;
}

// Tras desmontar:
console.log([...vivas].map((g) => g.userData.origen));
