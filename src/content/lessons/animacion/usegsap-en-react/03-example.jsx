import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Tarjeta() {
  const contenedor = useRef(null);

  useGSAP(
    () => {
      gsap.from(".titulo", { autoAlpha: 0, y: 24, duration: 0.6 });
      gsap.from(".linea", { scaleX: 0, transformOrigin: "left", duration: 0.5, delay: 0.2 });
    },
    { scope: contenedor }
  );

  return (
    <article ref={contenedor}>
      <span className="linea" />
    </article>
  );
}
