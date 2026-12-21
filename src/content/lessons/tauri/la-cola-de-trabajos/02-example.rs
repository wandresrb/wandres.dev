pub enum Estado { Pendiente, Corriendo { progreso: f32 }, Hecho, Fallido(String), Cancelado }

pub struct Trabajo {
    pub id: Uuid,
    pub descripcion: String,        // lo que el usuario ve
    pub estado: Estado,
}

pub struct Cola {
    trabajos: RwLock<Vec<Trabajo>>,
    semaforo: Semaphore,            // cuántos a la vez
}
