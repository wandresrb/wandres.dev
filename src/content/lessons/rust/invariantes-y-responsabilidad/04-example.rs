fn colgante() -> i32 {
    let p: *const i32;
    {
        let x = 10;
        p = &x;         // p apunta a x
    }                    // x muere aqui: p queda colgante
    unsafe { *p }        // UB: leer memoria de un valor que ya no existe
}
