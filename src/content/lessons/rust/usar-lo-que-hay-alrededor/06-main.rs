let minimo = 5;
let largas: Vec<&String> = palabras.iter().filter(|p| p.len() >= minimo).collect();
println!("{largas:?}");
