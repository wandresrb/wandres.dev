async fn para_cada<F: AsyncFn(u32)>(f: F) {
    for i in 0..3 {
        f(i).await; // llamar devuelve un future; se espera
    }
}

let base = leer_config().await;
para_cada(async |i| {
    let r = servicio(i).await; // el cuerpo puede tener sus propios .await
    registrar(base, i, r).await;
}).await;
