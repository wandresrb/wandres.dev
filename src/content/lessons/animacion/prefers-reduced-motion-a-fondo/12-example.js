const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");

function aplicar() {
  document.documentElement.dataset.movimiento = consulta.matches ? "reducido" : "completo";
}

consulta.addEventListener("change", aplicar);
aplicar();
