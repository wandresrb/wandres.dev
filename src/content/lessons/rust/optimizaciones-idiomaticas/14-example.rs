// MAL: la variante Datos infla el enum entero a mas de 1 KB.
enum Mensaje {
    Ping,
    Datos([u8; 1024]),
}

// BIEN: Box mete la carga en el heap; el enum vuelve a ser diminuto.
enum MensajeCompacto {
    Ping,
    Datos(Box<[u8; 1024]>),   // un Ping ya no arrastra 1 KB de peso muerto
}
