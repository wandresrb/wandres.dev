// concepto: rust-future-y-poll
pub mod sim;

use sim::Servidor;

pub async fn pagina_con_imagen(servidor: &Servidor, ruta: &str) -> Option<usize> {
    let pagina = servidor.pedir(ruta).await?;
    let mut bytes = pagina.texto.len();
    if let Some(imagen) = pagina.imagen {
        if let Some(datos) = servidor.pedir(&imagen).await {
            bytes += datos.texto.len();
        }
    }
    servidor.anotar(ruta);
    Some(bytes)
}
