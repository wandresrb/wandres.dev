import { Signal } from "signal-polyfill";

const contador = new Signal.State(0);
const doble = new Signal.Computed(() => contador.get() * 2);

contador.get();     // lee y, si hay rastreo activo, registra la dependencia
doble.get();        // calcula 0 la primera vez y lo cachea

contador.set(5);    // escribe: marca sucio a doble, pero no lo recalcula
doble.get();        // recomputa perezosamente bajo demanda: 10
