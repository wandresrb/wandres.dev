use std::rc::Rc;

struct Limpio {
    id: u64,
    nombre: String,
} // Send + Sync: todos sus campos lo son

struct Contaminado {
    id: u64,
    cache: Rc<String>, // Rc no es Send ni Sync...
} // ...asi que Contaminado tampoco lo es, automaticamente
