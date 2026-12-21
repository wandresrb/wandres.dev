let palabras = ["rust", "es", "seguro", "y", "veloz"];
let minimo = 3;                                 // umbral capturado

let largas: Vec<&str> = palabras.iter()
    .filter(|p| p.len() >= minimo)              // captura &minimo
    .copied()
    .collect();
// largas == ["rust", "seguro", "veloz"]
