fn main() {
    let mut lista = vec![String::from("a"), String::from("b")];
    let primero = &lista[0];       // prestamos el primer elemento para leerlo
    lista.push(String::from("c")); // ...y a la vez pedimos mutar la lista
    println!("{primero}");
}
