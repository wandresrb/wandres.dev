let cortas = palabras.iter().filter(|p| p.len() == 3).count();
let hay_con_m = palabras.iter().any(|p| p.starts_with('m'));
let primera_con_m = palabras.iter().find(|p| p.starts_with('m'));
println!("{cortas} {hay_con_m} {primera_con_m:?}");
