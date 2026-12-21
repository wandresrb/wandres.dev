let nombre = "Turing";
let anio = 1936;
let frase = format!("{nombre} publicó en {anio}"); // String nuevo: "Turing publicó en 1936"

let mut acc = String::new();     // String vacío, sin reservar aún
acc.push_str("hola");            // añade un &str al final
acc.push(' ');                   // añade un solo char
acc.push_str("mundo");
