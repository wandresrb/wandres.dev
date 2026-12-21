fn main() {
    let mut lista = vec![String::from("a"), String::from("b")];
    {
        let primero = &lista[0];
        println!("primero es {primero}"); // usamos el prestamo...
    }                                     // ...y aqui muere, se libera el dato
    lista.push(String::from("c"));        // ahora no hay prestamo vivo: correcto
}
