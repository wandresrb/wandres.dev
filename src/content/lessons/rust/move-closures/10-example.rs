let texto = String::from("hola");
let repetible = move || texto.len();   // posee texto, pero solo lo LEE

println!("{}", repetible());   // se puede llamar
println!("{}", repetible());   // ...muchas veces: es Fn
