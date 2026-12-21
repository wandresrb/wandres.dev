import { batch } from "solid-js";

batch(() => {
  setX(1);
  setY(2);
}); // una sola reaccion al cerrar el lote
