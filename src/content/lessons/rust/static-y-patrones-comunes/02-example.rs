fn exige_static<T: 'static>(_valor: T) {}

fn main() {
    let s = String::from("dueño de sus bytes");
    exige_static(s);          // OK: `String: 'static`, aunque `s` sea local y efímero
    exige_static(42_i32);     // OK: un i32 no contiene referencias

    let texto = String::from("...");
    let vista: &str = &texto;
    // exige_static(vista);   // ERROR: `&str` con lifetime local NO es 'static
}
