// utils.js exporta dos funciones
export function usada() { return 1; }
export function jamas() { return 2; }   // nadie la importa en todo el grafo

// app.js importa solo una
import { usada } from "./utils.js";
usada();
// tras el tree shaking, jamas() no existe en el bundle: era codigo muerto
