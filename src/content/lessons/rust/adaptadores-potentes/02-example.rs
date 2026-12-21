let nombres = ["Ana", "Beto", "Cira"];
let edades = [30, 25, 41];

let pares: Vec<(&str, i32)> = nombres.iter().copied().zip(edades).collect();
assert_eq!(pares[1], ("Beto", 25));
