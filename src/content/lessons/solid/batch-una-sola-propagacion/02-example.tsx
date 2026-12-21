import { createSignal, createMemo, batch } from "solid-js";

const [nombre, setNombre] = createSignal("Ada");
const [apellido, setApellido] = createSignal("Lovelace");

const completo = createMemo(() => {
  console.log("recalculo");
  return `${nombre()} ${apellido()}`;
});

batch(() => {
  setNombre("Grace");
  setApellido("Hopper");
}); // "recalculo" se imprime UNA vez, no dos
