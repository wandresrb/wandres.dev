fn main() {
    let referencia;
    {
        let efimero = String::from("vida breve");
        referencia = &efimero;   // préstamo de algo que va a morir enseguida
    } // aquí muere `efimero`: su buffer se libera
    println!("{referencia}");    // ERROR E0597: `efimero` does not live long enough
}
