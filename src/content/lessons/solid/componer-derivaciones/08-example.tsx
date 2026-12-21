import { batch } from "solid-js";

batch(() => {
  setNombre("Grace");
  setApellido("Hopper");
});
// completo se recomputa UNA vez, ya con ambos valores nuevos,
// no una por setNombre y otra por setApellido.
