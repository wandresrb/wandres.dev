pub struct Lanzamiento {
    pub programa: Programa,          // un enumerado, no una cadena. Ver abajo
    pub args: Vec<String>,
    pub limite: Duration,            // con valor por omisión
    pub progreso: Option<Box<dyn Fn(Progreso) + Send>>,
}

pub struct Procesos {
    vivos: Mutex<HashMap<Uuid, Child>>,
}

impl Procesos {
    pub async fn ejecutar(&self, l: Lanzamiento) -> Result<Resultado, ErrorProceso> { /* … */ }
    pub async fn cancelar(&self, id: Uuid) -> bool { /* … */ }
    pub async fn matar_todos(&self) { /* al cerrar. Nivel 25 */ }
}
