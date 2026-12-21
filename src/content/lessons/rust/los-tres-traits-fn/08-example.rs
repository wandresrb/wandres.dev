// Async closure nativa (Rust 2024 / 1.85+)
let enviar = async |dato: &str| {
    procesar_red(dato).await; // ¡presta dato de forma segura a través de los .await!
};

// Parámetro de orden superior que acepta operaciones asíncronas:
async fn procesar_items<F>(items: &[String], mut operacion: F)
where
    F: AsyncFnMut(&str) -> bool,
{
    for item in items {
        if operacion(item).await {
            println!("Procesado: {item}");
        }
    }
}
