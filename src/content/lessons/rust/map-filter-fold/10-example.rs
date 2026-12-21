let nombres = ["Ada", "Alan", "Grace"];
let edades = [36, 41, 45];
let fichas: Vec<(&str, i32)> = nombres
    .iter()
    .copied()
    .zip(edades.iter().copied())
    .collect();
// [("Ada", 36), ("Alan", 41), ("Grace", 45)]
