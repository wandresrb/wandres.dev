import { startTransition } from "solid-js";

// La actualización se marca como transición:
startTransition(() => setId(2));
// La Ficha vieja permanece visible; cuando obtenerUsuario(2) resuelve,
// se cambia de golpe, sin pasar por el fallback
