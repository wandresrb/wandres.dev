import { createSignal, from, observable, createEffect } from "solid-js";
import { from as rxFrom } from "rxjs";
import { debounceTime } from "rxjs/operators";

const [texto, setTexto] = createSignal("");

// solid -> rxjs -> operadores -> solid
const textoDebounced = from(
  rxFrom(observable(texto)).pipe(debounceTime(300)),
);

createEffect(() => console.log("estable:", textoDebounced())); // Accessor de nuevo
