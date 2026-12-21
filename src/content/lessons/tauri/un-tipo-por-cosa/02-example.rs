// A · un tipo grande con todo dentro
pub struct AppState {
    pub db: Mutex<Connection>,
    pub sesion: Mutex<Option<Sesion>>,
    pub cache: Mutex<HashMap<ProyectoId, Portada>>,
    pub trabajos: Mutex<HashMap<TrabajoId, CancellationToken>>,
    pub config: Config,
}

// B · un tipo por cosa
pub struct Db(pub Mutex<Connection>);
pub struct SesionActual(pub Mutex<Option<Sesion>>);
pub struct CachePortadas(pub Mutex<HashMap<ProyectoId, Portada>>);
pub struct Trabajos(pub Mutex<HashMap<TrabajoId, CancellationToken>>);
pub struct Ajustes(pub Config);   // no muta: sin envoltura
