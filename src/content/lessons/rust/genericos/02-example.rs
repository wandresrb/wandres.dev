fn mayor_de(lista: &[i32]) -> &i32 {
    let mut mayor = &lista[0];
    for x in lista {
        if x > mayor {
            mayor = x;
        }
    }
    mayor
}
