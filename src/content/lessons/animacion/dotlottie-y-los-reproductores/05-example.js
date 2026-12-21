// lottie-web
import lottie from "lottie-web";

const animacion = lottie.loadAnimation({
  container: document.querySelector("#caja"),
  renderer: "svg",
  loop: true,
  autoplay: false,
  path: "/animaciones/carga.json",
});

animacion.addEventListener("DOMLoaded", () => animacion.play());
