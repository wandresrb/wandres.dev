import { onMount, onCleanup } from "solid-js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Tarjeta(props) {
  let contenedor;
  let ctx;

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.from(".titulo", { autoAlpha: 0, y: 24, duration: 0.6 });

      ScrollTrigger.create({
        trigger: contenedor,
        start: "top 75%",
        onEnter: () => contenedor.classList.add("visto"),
      });
    }, contenedor);
  });

  onCleanup(() => ctx?.revert());

  return (
    <article ref={contenedor}>
      <h3 class="titulo">{props.titulo}</h3>
    </article>
  );
}
