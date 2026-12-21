// mates.ts
export const PI = 3.14159;                 // named export
export function sumar(a: number, b: number) { return a + b; }
export class Vector { /* ... */ }

export default function crear() { /* ... */ }   // default: una por módulo

// re-exportar sin traer el símbolo al ámbito local
export { sumar as add } from "./mates.ts";
export * as geometria from "./geometria.ts";
