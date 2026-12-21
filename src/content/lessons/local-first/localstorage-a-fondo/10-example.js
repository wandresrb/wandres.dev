// Lo unico que justifica un acceso sincrono: decidir antes de pintar
const tema = localStorage.getItem("tema") ?? "claro";
document.documentElement.dataset.tema = tema; // sin salto visual

// La escritura no tiene esa urgencia: difiérela fuera del camino critico
function guardarTema(valor) {
  requestIdleCallback(() => localStorage.setItem("tema", valor));
}
