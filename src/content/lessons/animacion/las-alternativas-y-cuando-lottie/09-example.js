import { Rive } from "@rive-app/canvas";

const r = new Rive({
  src: "/animaciones/boton.riv",
  canvas: document.querySelector("#lienzo"),
  autoplay: true,
  stateMachines: "Interaccion",
  onLoad: () => {
    const entradas = r.stateMachineInputs("Interaccion");
    const encendido = entradas.find((e) => e.name === "encendido");
    document.querySelector("#interruptor")
      .addEventListener("change", (e) => { encendido.value = e.target.checked; });
  },
});
