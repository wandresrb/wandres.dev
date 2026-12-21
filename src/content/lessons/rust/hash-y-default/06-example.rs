#[derive(Default, Debug)]
struct Config {
    host: String,   // ""
    puerto: u16,    // 0
    reintentos: u8, // 0
    tls: bool,      // false
}

fn main() {
    let c = Config::default();
    // ..Default::default() rellena el resto tras fijar solo lo que te importa
    let d = Config { puerto: 8080, tls: true, ..Default::default() };
    println!("{c:?}\n{d:?}");
}
