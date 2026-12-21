// contador.ts
export let cuenta = 0;
export function incrementar() { cuenta++; }

// main.ts
import { cuenta, incrementar } from "./contador.ts";
console.log(cuenta); // 0
incrementar();
console.log(cuenta); // 1  ← el binding se actualiza solo
