fn main() {
    let p;
    {
        let v = vec![1, 2, 3];
        p = v.as_ptr();      // p apunta al buffer de v
    }                         // v se destruye aqui: p queda colgante
    let _leido = unsafe { *p }; // uso tras liberacion: UB
    println!("{_leido}");
}
