let hola = String::from("hola");
let saludo = hola + " mundo";        // `hola` se CONSUME; el &str va a la derecha
let mejor = format!("{saludo}!");    // sin consumir nada, más legible para varias piezas

let s = String::from("rust");
assert!(s == "rust");                // String vs &str: compara directo, sin .as_str()
assert!("rust" == s.as_str());       // y al revés también
