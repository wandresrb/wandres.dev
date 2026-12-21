pub struct Trabajo {
    pub testigo: CancellationToken,
    pub manejador: JoinHandle<()>,
}

pub struct Trabajos(pub Mutex<HashMap<TrabajoId, Trabajo>>);

impl Trabajos {
    pub fn registrar(&self, id: TrabajoId, t: Trabajo) {
        self.0.lock().unwrap().insert(id, t);
    }

    pub fn cancelar(&self, id: TrabajoId) {
        if let Some(t) = self.0.lock().unwrap().get(&id) { t.testigo.cancel(); }
    }

    /// Pide a todos que paren y devuelve los manejadores para esperarlos.
    pub fn cancelar_todos(&self) -> Vec<JoinHandle<()>> {
        let mut g = self.0.lock().unwrap();
        for t in g.values() { t.testigo.cancel(); }
        g.drain().map(|(_, t)| t.manejador).collect()
    }
}
