fn usa_corta<'a>(_r: &'a str) {}

fn main() {
    let global: &'static str = "vivo todo el programa";
    usa_corta(global);   // OK: 'static sobrevive a cualquier 'a; se acorta sin peligro
    // dar una región más larga donde se pide una más corta siempre es seguro
}
