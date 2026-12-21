// PELIGRO si read_exact NO es cancel-safe: en cada vuelta del bucle,
// si el timer gana, los bytes ya leidos por read_exact se PIERDEN,
// porque vivian en el estado del future que acabamos de dropear.
loop {
    tokio::select! {
        r = socket.read_exact(&mut buf) => usar(&buf, r),
        _ = tick.tick() => registrar_latido(),
    }
}
