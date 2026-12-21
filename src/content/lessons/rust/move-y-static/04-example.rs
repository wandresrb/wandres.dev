fn exige_static<T: 'static>(_x: T) {}

fn demo() {
    let s = String::from("efimero");
    exige_static(s);              // OK: String posee sus datos, es 'static

    let local = 42;
    let r: &i32 = &local;
    // exige_static(r);           // ERROR: &'a i32 depende de local, no es 'static

    let lit: &'static str = "vivo todo el programa";
    exige_static(lit);            // OK: la referencia ya es 'static
}
