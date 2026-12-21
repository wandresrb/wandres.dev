// El iterador con acotacion de limites y el bucle crudo compilan
// al MISMO codigo maquina: las abstracciones de Rust son de coste cero.
let suma: u32 = registros.iter().map(|r| r.contador).sum();
