// 1. Prestar: la función lee sin apropiarse (métodos que toman &self no mueven).
let s = String::from("dato");
let n = s.len();
println!("{s} mide {n}");     // `s` sigue viva

// 2. Clonar: dos dueños independientes cuando de verdad necesitas dos copias.
let original = String::from("dato");
let copia = original.clone();
println!("{original} y {copia}");

// 3. Reordenar: usa el origen ANTES de moverlo, no después.
let dato = String::from("dato");
println!("{dato}");        // último uso del origen...
let dueno = dato;          // ...ahora sí, muévelo sin conflicto
println!("{dueno}");
