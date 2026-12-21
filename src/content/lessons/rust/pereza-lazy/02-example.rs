let it = (1..=3).map(|x| {
    println!("procesando {x}");   // efecto visible... si se ejecutara
    x * 2
});
println!("iterador construido");
// Salida hasta aqui: solo "iterador construido".
// map no ha llamado a la clausura ni una vez.
