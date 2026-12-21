// Un identificador que solo se construye validando
pub struct ProyectoId(String);

impl ProyectoId {
    pub fn nuevo(s: &str) -> Result<Self, ProyectoError> {
        // solo letras, números y guiones; longitud acotada
        if s.is_empty() || s.len() > 64 || !s.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
            return Err(ProyectoError::IdInvalido);
        }
        Ok(ProyectoId(s.to_string()))
    }
    pub fn como_fichero(&self) -> String { format!("{}.json", self.0) }
}

// Y la deserialización pasa por ahí, así que un valor inválido
// NO LLEGA AL COMANDO: falla en el tramo 6 del recorrido
impl<'de> serde::Deserialize<'de> for ProyectoId { … }
