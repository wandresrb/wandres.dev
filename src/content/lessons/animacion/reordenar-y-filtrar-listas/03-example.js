import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const lista = document.querySelector(".lista");

document.querySelectorAll("[data-orden]").forEach((boton) => {
  boton.addEventListener("click", () => {
    const items = gsap.utils.toArray(".item");
    const estado = Flip.getState(items);
    const clave = boton.dataset.orden;

    items
      .slice()
      .sort((a, b) =>
        clave === "precio"
          ? Number(a.dataset.precio) - Number(b.dataset.precio)
          : a.dataset.nombre.localeCompare(b.dataset.nombre)
      )
      .forEach((item) => lista.appendChild(item));

    Flip.from(estado, {
      duration: 0.55,
      ease: "power2.inOut",
      stagger: 0.03,
      absolute: true,
    });
  });
});
