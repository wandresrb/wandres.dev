// En otro crate:
struct MiFormato;
// impl formato::Formato for MiFormato { ... }
// ERROR: no puedes implementar Formato sin implementar sello::Sellado,
// que es privado y ni siquiera puedes nombrar
