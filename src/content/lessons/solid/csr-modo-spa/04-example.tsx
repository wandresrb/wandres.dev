// src/entry-client.tsx  —  el mismo codigo sirve para ambos modos
import { mount, StartClient } from "@solidjs/start/client";

// Con SSR: hidrata el HTML del servidor. Sin SSR: renderiza desde cero.
mount(() => <StartClient />, document.getElementById("app")!);
