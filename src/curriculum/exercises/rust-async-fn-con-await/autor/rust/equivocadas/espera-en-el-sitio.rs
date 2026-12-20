// concepto: rust-future-y-poll
pub mod sim;

use sim::{Servidor, ejecutar};

pub async fn pagina_con_imagen(servidor: &Servidor, ruta: &str) -> Option<usize> {
    let (pagina, _) = ejecutar(servidor.pedir(ruta));
    let pagina = pagina?;
    let mut bytes = pagina.texto.len();
    if let Some(imagen) = pagina.imagen {
        if let (Some(datos), _) = ejecutar(servidor.pedir(&imagen)) {
            bytes += datos.texto.len();
        }
    }
    ejecutar(servidor.anotar(ruta));
    Some(bytes)
}
