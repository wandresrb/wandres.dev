let mut n = 0_i32;
let p: *mut i32 = &raw mut n;
unsafe {
    *p = 99;              // escritura directa
    let leido = *p;       // lectura directa
    assert_eq!(leido, 99);

    p.write(123);         // mueve 123 al destino, sin dropear lo anterior
    let x = p.read();     // copia bit a bit el valor, sin dropear el origen
    assert_eq!(x, 123);
}
