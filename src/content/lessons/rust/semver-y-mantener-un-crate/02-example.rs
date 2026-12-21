// v1.0.0
pub enum Estado { Activo, Inactivo }

// v1.1.0 -> ESTO ROMPE: un match exhaustivo del usuario ya no cubre todo
pub enum Estado { Activo, Inactivo, Suspendido }
