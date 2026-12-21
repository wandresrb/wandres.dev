import { afterEach } from "vitest";

afterEach(() => {
  instancia?.dispose();   // cada test arranca con una sesion virgen
  instancia = null;
});
