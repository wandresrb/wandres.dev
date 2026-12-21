import { createReaction } from "solid-js";

function alCambiar<T>(fuente: () => T, efecto: (v: T) => void) {
  const track = createReaction(() => {
    efecto(fuente());        // reacciona
    track(() => fuente());   // se re-arma para el próximo cambio
  });
  track(() => fuente());     // primera observación, sin ejecutar el efecto
}

// uso: reacciona a cada cambio de estado, jamás al valor inicial
alCambiar(estado, (v) => console.log("nuevo estado:", v));
