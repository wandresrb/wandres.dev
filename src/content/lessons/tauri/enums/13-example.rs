#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Orden { PorNombre, PorFecha, PorTamano }
