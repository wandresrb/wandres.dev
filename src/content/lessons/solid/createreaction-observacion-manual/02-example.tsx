import { createSignal, createReaction } from "solid-js";

const [dato, setDato] = createSignal("inicial");

const track = createReaction(() => {
  console.log("¡algo que observé cambió!");
});

track(() => dato()); // ahora observa a dato

setDato("nuevo");    // dispara el callback UNA vez
setDato("otro");     // ya no dispara: la reacción se consumió
