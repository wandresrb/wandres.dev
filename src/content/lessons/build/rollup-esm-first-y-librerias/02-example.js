// utilidades.js
export function usada() { return 1 }
export function ignorada() { return 2 }

// main.js
import { usada } from './utilidades.js'
console.log(usada())
