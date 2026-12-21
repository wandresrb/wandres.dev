// 1 · los mensajes: una variante por operación
pub enum Msg {
    Guardar { id: ProyectoId, contenido: String, resp: oneshot::Sender<Result<(), Error>> },
    Listar { resp: oneshot::Sender<Vec<ProyectoResumen>> },
    Invalidar { id: ProyectoId },          // sin respuesta: no lleva canal
}

// 2 · la tarea: posee el dato y atiende en bucle
pub fn arrancar(mut rx: mpsc::Receiver<Msg>) {
    tauri::async_runtime::spawn(async move {
        let mut estado = Estado::cargar().await;   // solo esta tarea lo ve
        while let Some(msg) = rx.recv().await {
            match msg {
                Msg::Guardar { id, contenido, resp } => {
                    let r = estado.guardar(id, &contenido).await;
                    let _ = resp.send(r);          // si nadie espera, da igual
                }
                Msg::Listar { resp } => { let _ = resp.send(estado.listar()); }
                Msg::Invalidar { id } => estado.invalidar(id),
            }
        }
    });
}

// 3 · el estado registrado es solo el emisor
pub struct Proyectos(pub mpsc::Sender<Msg>);
