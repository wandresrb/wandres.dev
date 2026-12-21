struct Releedor { buffer: String }

// Queremos: cada next presta el buffer interno... pero Item es un tipo fijo,
// no puede ser &'a str para el 'a de esta llamada. No hay forma de escribirlo.
// impl Iterator for Releedor { type Item = &str;  // que 'a? imposible
