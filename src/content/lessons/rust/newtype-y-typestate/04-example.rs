pub struct Ascii(Vec<u8>); // invariante: todo byte es ASCII, es decir < 128

impl Ascii {
    pub fn new(bytes: Vec<u8>) -> Option<Ascii> {
        bytes.is_ascii().then_some(Ascii(bytes)) // valida una sola vez, en la frontera
    }

    pub fn como_str(&self) -> &str {
        // SAFETY: la invariante garantiza ASCII, que es UTF-8 valido por definicion,
        // asi que podemos omitir la revalidacion que hace from_utf8
        unsafe { std::str::from_utf8_unchecked(&self.0) }
    }
}
