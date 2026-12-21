use tracing::{info, debug, span, Level};

async fn atender(id: u64) {
    let s = span!(Level::INFO, "atender", peticion = id);
    let _guard = s.enter();          // el span queda activo mientras viva _guard
    debug!("validando la peticion"); // este event es hijo del span atender
    let datos = consultar(id).await;
    info!(bytes = datos.len(), "consulta lista");
}
