fn main() {
    let referencia;
    {
        let efimero = String::from("vida breve");
        referencia = &efimero;   // se presta algo que va a morir enseguida
    } // aquí se libera `efimero`: su buffer desaparece

    println!("{referencia}");    // ERROR E0597: `efimero` does not live long enough
}
