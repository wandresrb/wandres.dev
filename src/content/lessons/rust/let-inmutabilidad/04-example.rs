fn main() {
    let mut contador = 0;
    contador += 1;      // ahora sí: el binding es mutable
    contador = 10;      // reasignación completa, también válida
    println!("{contador}");
}
