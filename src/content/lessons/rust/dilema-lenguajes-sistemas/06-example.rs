// El equivalente Rust del saludo() de C. NO COMPILA, y esa es la victoria.
fn saludo() -> &str {
    let buf = String::from("hola, mundo");
    &buf
}
// error[E0106]: missing lifetime specifier
// error[E0515]: cannot return reference to local variable `buf`
//   el valor `buf` se libera al final de la funcion
