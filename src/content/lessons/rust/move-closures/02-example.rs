fn crea_sumador(base: i32) -> impl Fn(i32) -> i32 {
    |x| x + base   // ERROR: captura &base, pero base muere al retornar
}
