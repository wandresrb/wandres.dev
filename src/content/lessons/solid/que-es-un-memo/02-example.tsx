import { createSignal, createMemo } from "solid-js";

const [radio, setRadio] = createSignal(2);

const area = createMemo(() => {
  console.log("calculando area");
  return Math.PI * radio() ** 2;
});

area(); // lee el valor cacheado; NO recalcula
area(); // idem: "calculando area" se imprimió una sola vez
setRadio(3); // ahora sí: la fuente cambió, el memo se recomputa
