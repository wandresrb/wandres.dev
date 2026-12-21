const MAX_PUNTOS: u32 = 100_000;
const SEGUNDOS_POR_HORA: u32 = 60 * 60;   // se evalúa en compilación

fn main() {
    const LOCAL: f64 = 3.141_592_653_589_793;  // válida en cualquier ámbito
    println!("{MAX_PUNTOS} {SEGUNDOS_POR_HORA} {LOCAL}");
}
