// spawn crea tareas independientes que un runtime multihilo PUEDE
// correr en paralelo. Exige 'static y Send, y no toma prestado local.
let h1 = tokio::spawn(async move { precio_owned(sku1).await });
let h2 = tokio::spawn(async move { stock_owned(sku2).await });
let (p, s) = (h1.await.unwrap(), h2.await.unwrap());
