use std::time::{Duration, Instant};

const CADA_N: usize = 100;
const CADA_MS: u64 = 50;   // ~20 mensajes por segundo

let mut ultimo = Instant::now();
for (i, item) in items.enumerate() {
    procesar(item).await?;

    let toca_por_cantidad = (i + 1) % CADA_N == 0;
    let toca_por_tiempo = ultimo.elapsed() >= Duration::from_millis(CADA_MS);
    if toca_por_cantidad || toca_por_tiempo {
        progreso.send(Progreso::Avance { hechos: i + 1, total })?;
        ultimo = Instant::now();
    }
}
// y SIEMPRE el último, aunque no toque por ninguna de las dos
progreso.send(Progreso::Fin { total, fallidos })?;
