fn unir(piezas: &[&str]) -> String {  // pide vistas, entrega un dueño nuevo
    let mut acc = String::new();      // el acumulador POSEE: va a crecer
    for p in piezas {
        acc.push_str(p);              // cada pieza solo se lee: basta la vista
    }
    acc                               // se mueve la PROPIEDAD al llamador
}
