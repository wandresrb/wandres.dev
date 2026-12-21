use std::time::{Duration, Instant};
use tokio::time::sleep;

fn ms_desde(t0: Instant) -> u128 {
    t0.elapsed().as_millis() / 100 * 100
}

async fn descargar(nombre: &str, ms: u64, t0: Instant) {
    sleep(Duration::from_millis(ms)).await;
    println!("{:>4} ms  {nombre} termina", ms_desde(t0));
}

#[tokio::main]
async fn main() {
    let t0 = Instant::now();
    let a = tokio::spawn(descargar("a", 300, t0));
    let b = tokio::spawn(descargar("b", 100, t0));
    let c = tokio::spawn(descargar("c", 200, t0));
    let _ = tokio::join!(a, b, c);
    println!("total: {} ms", ms_desde(t0));
}
