#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]   // en TODOS los tipos que cruzan
pub struct Filtro {
    pub incluir_archivados: bool,    // cruza como incluirArchivados
}
