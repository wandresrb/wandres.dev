// La lista se re-renderiza entera desde datos
const estado = Flip.getState(".item");

lista.innerHTML = datos
  .sort(comparador)
  .map((d) => `<li class="item" data-flip-id="${d.id}">${d.nombre}</li>`)
  .join("");

Flip.from(estado, {
  targets: ".item",   // los nodos NUEVOS
  duration: 0.5,
  absolute: true,
});
