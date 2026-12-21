// a.ts importa de b.ts y b.ts importa de a.ts: un ciclo
// En dev el orden de peticiones lo salva; tras el hoisting del build,
// valor puede leerse antes de asignarse y quedar en undefined.
import { valor } from "./b";
export const derivado = valor * 2;   // NaN si valor aun no existe
