// dotlottie-web
import { DotLottie } from "@lottiefiles/dotlottie-web";

const dl = new DotLottie({
  canvas: document.querySelector("#lienzo"),
  src: "/animaciones/carga.lottie",
  loop: true,
  autoplay: true,
});

dl.addEventListener("complete", () => dl.destroy());
