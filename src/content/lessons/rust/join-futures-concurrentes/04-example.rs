async fn ficha(sku: &str) -> (u32, u32) {
    // Ambos futures avanzan solapados. La espera total es el MAXIMO
    // de las dos latencias, no la suma: ~10 ms en vez de ~20 ms.
    let (p, s) = tokio::join!(precio(sku), stock(sku));
    (p, s)
}
