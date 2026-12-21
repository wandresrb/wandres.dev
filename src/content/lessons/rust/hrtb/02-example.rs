// (1) 'a lo elige quien llama a `aplica`, ANTES de entrar en el cuerpo. Una region fija.
fn aplica_fijo<'a, F: Fn(&'a i32) -> &'a i32>(f: F, x: &'a i32) -> &'a i32 { f(x) }

// (2) F debe valer para CUALQUIER 'a; el cuerpo puede llamar a f con regiones distintas.
fn aplica_hrtb<F: for<'a> Fn(&'a i32) -> &'a i32>(f: F) {
    let a = 10;
    let b = 20;
    let _ra = f(&a);   // una region
    let _rb = f(&b);   // otra region distinta, mas corta
}
