use tracing::{info, instrument};

#[instrument]
async fn atender(id: u64, region: &str) -> usize {
    info!("empezando");
    let datos = consultar(id).await;
    info!(bytes = datos.len(), "consulta lista");
    datos.len()
}
