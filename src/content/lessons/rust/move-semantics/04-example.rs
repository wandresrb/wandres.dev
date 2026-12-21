let s1 = String::from("hola");
let s2 = s1.clone();         // COPIA PROFUNDA: buffer nuevo en el heap
println!("{s1} y {s2}");     // ambos válidos, dueños de buffers distintos
