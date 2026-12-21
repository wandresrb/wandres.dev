struct EstadoCompartido {
    listo: bool,
    waker: Option<Waker>, // el reactor o el hilo productor lo tomara y disparara
}
// se comparte como Arc<Mutex<EstadoCompartido>> entre el future y la fuente del dato
