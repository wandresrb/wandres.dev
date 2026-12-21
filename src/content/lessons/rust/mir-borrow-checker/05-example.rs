fn ejemplo() {
    let mut v = vec![1, 2, 3];
    let primero = &v[0];    // nace un prestamo compartido de v
    println!("{primero}");  // ultimo uso del prestamo: aqui termina su region
    v.push(4);              // &mut v: valido, porque en este punto el prestamo ya murio
}
