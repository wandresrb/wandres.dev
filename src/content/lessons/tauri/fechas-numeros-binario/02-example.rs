#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Registro {
    #[serde(with = "cadena")]     // un módulo pequeño que convierte a texto y de vuelta
    pub id: u64,
    pub tamano: u64,              // este sí cabe: no hace falta
}
