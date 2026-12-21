let saludo = String::from("hola");
let imprime = || println!("{saludo}");  // captura &saludo: solo lee
imprime();
println!("{saludo}");                    // saludo sigue disponible
