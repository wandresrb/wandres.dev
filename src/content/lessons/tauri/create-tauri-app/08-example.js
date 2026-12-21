import { invoke } from "@tauri-apps/api/core";

// Toda la superficie del puente, en una línea: un nombre y unos argumentos.
const saludo = await invoke("greet", { name: "mundo" });
