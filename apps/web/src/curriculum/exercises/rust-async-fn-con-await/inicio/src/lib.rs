pub mod sim;

use sim::Servidor;

pub async fn pagina_con_imagen(servidor: &Servidor, ruta: &str) -> Option<usize> {
    let _ = (servidor, ruta);
    None
}
