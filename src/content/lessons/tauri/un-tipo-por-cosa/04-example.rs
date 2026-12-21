impl CachePortadas {
    pub fn get(&self, id: ProyectoId) -> Option<Portada> {
        self.0.lock().unwrap().get(&id).cloned()
    }
    pub fn put(&self, id: ProyectoId, p: Portada) {
        self.0.lock().unwrap().insert(id, p);
    }
}
