use tracing::info;

async fn atender(id: u64) {
    let datos = consultar(id).await; // aqui la pila del SO vuelve al executor
    info!(bytes = datos.len(), "consulta lista");
}
