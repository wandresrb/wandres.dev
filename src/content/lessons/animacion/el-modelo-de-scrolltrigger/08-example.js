// Tras cualquier cambio que altere la altura del documento
document.querySelector(".acordeon").addEventListener("toggle", () => {
  ScrollTrigger.refresh();
});

// Y para el caso mas comun de todos: imagenes sin dimensiones declaradas
window.addEventListener("load", () => ScrollTrigger.refresh());
