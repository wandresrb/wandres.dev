fn main() {
    let r;                          // declaramos la referencia...
    {
        let efimero = 42;           // región de `efimero`: solo este bloque
        r = &efimero;               // 'r pretendería salir del bloque...
    } // aquí muere `efimero`: su región TERMINA
    // println!("{r}");             // ERROR E0597: 'r no cabe dentro de la de `efimero`
}
