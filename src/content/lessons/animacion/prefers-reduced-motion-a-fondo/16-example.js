const raiz = document.documentElement;
const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
const guardado = localStorage.getItem("movimiento"); // "reducido" | "completo" | null

function estado() {
  if (guardado) return guardado;
  return consulta.matches ? "reducido" : "completo";
}

function aplicar() {
  raiz.dataset.movimiento = estado();
  boton.setAttribute("aria-pressed", String(raiz.dataset.movimiento === "reducido"));
}

const boton = document.querySelector("#reducir-movimiento");
boton.addEventListener("click", () => {
  const nuevo = raiz.dataset.movimiento === "reducido" ? "completo" : "reducido";
  localStorage.setItem("movimiento", nuevo);
  aplicar();
});

consulta.addEventListener("change", aplicar);
aplicar();
