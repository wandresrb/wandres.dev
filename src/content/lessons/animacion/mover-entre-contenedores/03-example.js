import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

function moverTarea(tarea, columnaDestino) {
  const estado = Flip.getState(tarea);

  columnaDestino.appendChild(tarea);

  return Flip.from(estado, {
    duration: 0.5,
    ease: "power2.inOut",
    absolute: true,
    zIndex: 200,
  });
}

document.querySelectorAll(".tarea").forEach((tarea) => {
  tarea.addEventListener("click", () => {
    const actual = tarea.closest(".columna");
    const siguiente = actual.nextElementSibling ?? document.querySelector("#pendiente");
    moverTarea(tarea, siguiente);
  });
});
