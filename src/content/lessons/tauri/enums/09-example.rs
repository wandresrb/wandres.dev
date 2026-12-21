// La interna NO puede con esto: la variante lleva un valor, no campos.
pub enum Mensaje {
    Texto(String),
    Numeros(Vec<u32>),
}
