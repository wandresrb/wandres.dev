// math.js
export function suma(a, b) { return a + b }
export function resta(a, b) { return a - b }   // nadie la importa

// main.js
import { suma } from './math.js'
console.log(suma(2, 3))
// tras el tree shaking, resta nunca entra en el bundle final
