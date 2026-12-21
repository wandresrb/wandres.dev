// al arrancar: ¿quedó algo de la última vez?
for pid in leer_pids_registrados()? {
    if proceso_vive(pid) && es_nuestro(pid) {
        log::warn!("huérfano de una sesión anterior: {pid}");
        matar(pid);
    }
}
