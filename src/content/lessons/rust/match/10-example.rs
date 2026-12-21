let punto = (0, -7);
let donde = match punto {
    (0, 0) => "origen".to_string(),
    (x, 0) => format!("eje X en {x}"),          // liga x, exige y == 0
    (0, y) => format!("eje Y en {y}"),          // liga y, exige x == 0
    (x, y) if x == y => "diagonal".to_string(), // GUARDA: condición extra
    (x, y) => format!("libre en {x},{y}"),      // liga ambos
};
