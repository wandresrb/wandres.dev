import { createEventListener, makeEventListener } from "@solid-primitives/event-listener";

// create*: reactivo, se limpia solo con el dueno
createEventListener(window, "resize", () => actualizar());

// make*: imperativo, te devuelve la baja para que la gestiones tu
const baja = makeEventListener(window, "scroll", () => medir());
// ... cuando quieras: baja();
