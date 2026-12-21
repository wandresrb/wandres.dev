let s1 = String::from("hola");
let s2 = s1;            // MOVE: s1 cede la propiedad del buffer a s2
// println!("{s1}");    // ERROR E0382: s1 ya no es dueño de nada
println!("{s2}");       // s2 es el único dueño válido del buffer
