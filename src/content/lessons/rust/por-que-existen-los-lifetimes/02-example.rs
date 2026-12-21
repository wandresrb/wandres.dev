fn main() {
    let dato = String::from("hola");   // nace el dato
    let r = &dato;                     // empieza la REGIÓN de `r`
    println!("{r}");                   // último uso: aquí TERMINA la región de `r`
    // desde aquí `r` ya no está viva, aunque `dato` siga en scope
    println!("{dato}");                // `dato` se sigue usando por valor
} // aquí muere `dato` y se libera su buffer
