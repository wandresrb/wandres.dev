import { batch } from "solid-js";

// una sola propagacion aunque muevas tres signals
batch(() => {
  setNombre("Ada");
  setEdad(36);
  setActivo(true);
});
