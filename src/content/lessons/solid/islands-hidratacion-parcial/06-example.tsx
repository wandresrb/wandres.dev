import { hydrate } from "solid-js/web";

// Adopta el HTML del servidor y le engancha reactividad, sin recrear nodos.
hydrate(() => <App />, document.getElementById("app")!);
