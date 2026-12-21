function flip(elemento, cambiarLayout) {
  // First: medir el estado actual
  const primero = elemento.getBoundingClientRect();

  // Last: aplicar el cambio real
  cambiarLayout();

  // Medir el estado final
  const ultimo = elemento.getBoundingClientRect();

  // Invert: calcular la diferencia y cancelarla
  const dx = primero.left - ultimo.left;
  const dy = primero.top - ultimo.top;
  const sx = primero.width / ultimo.width;
  const sy = primero.height / ultimo.height;

  // Play: animar la transformacion hasta cero
  return elemento.animate(
    [
      { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration: 400, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
  );
}

// Uso: mover una tarjeta de un contenedor a otro
const tarjeta = document.querySelector(".tarjeta");
const destino = document.querySelector(".columna-derecha");

document.querySelector("#mover").addEventListener("click", () => {
  flip(tarjeta, () => destino.appendChild(tarjeta));
});
