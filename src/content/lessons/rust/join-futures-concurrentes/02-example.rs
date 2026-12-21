async fn precio(sku: &str) -> u32 { /* 10 ms de red */ 0 }
async fn stock(sku: &str) -> u32 { /* 10 ms de red */ 0 }

async fn ficha_lenta(sku: &str) -> (u32, u32) {
    let p = precio(sku).await; // cede 10 ms; nadie mas de ESTA tarea avanza
    let s = stock(sku).await;  // solo EMPIEZA cuando precio ya volvio
    (p, s) // coste total: 10 + 10 = 20 ms
}
