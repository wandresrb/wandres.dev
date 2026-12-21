#[derive(Clone, serde::Serialize, specta::Type)]
#[serde(tag = "tipo", rename_all = "camelCase")]
pub enum Progreso {
    Inicio { total: usize },
    Avance { hechos: usize, total: usize },
    Aviso { indice: usize, motivo: String },
    Fin { total: usize, fallidos: usize },
}
