// Declarativa: sustitucion de patrones, en el mismo crate, sin dependencias.
macro_rules! cuadrado {
    ($x:expr) => { $x * $x };
}
let n = cuadrado!(7); // se expande literalmente a 7 * 7

// Procedural: un programa que corre en compilacion, en un crate aparte.
// #[derive(Serialize)] es imposible con macro_rules!, porque necesita
// LEER los campos del struct: eso es introspeccion, no sustitucion.
