// esbozo de lo que insert hace por dentro
function insert(padre, valor, marcador) {
  if (typeof valor === "function")
    createRenderEffect(() => reconciliar(padre, valor(), marcador));
  else reconciliar(padre, valor, marcador);   // dato plano: una sola vez
}
