import { createEffect, onCleanup } from "solid-js";

createEffect(() => {
  const abierto = props.abierto;   // dependencia detectada sola
  gsap.to(".panel", { height: abierto ? "auto" : 0, duration: 0.4 });
});
