let linea = "  clave=valor  ";
let limpia = linea.trim();                     // &str hacia el interior de `linea`, sin copiar
let (k, v) = limpia.split_once('=').unwrap();  // dos &str, ambos sub-slices de `linea`
println!("[{k}] [{v}]");                       // [clave] [valor]
