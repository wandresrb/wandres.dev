import { from } from "solid-js";
import { interval } from "rxjs";

const tick = from(interval(1000)); // Accessor<number | undefined>

// en el grafo se lee como cualquier signal
createEffect(() => console.log("tick:", tick()));
