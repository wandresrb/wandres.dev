// PELIGRO EN MULTIHILO: ambos campos caen en la MISMA línea de caché de 64 bytes
struct Contadores {
    hilo_a: std::sync::atomic::AtomicU64, // 8 bytes
    hilo_b: std::sync::atomic::AtomicU64, // 8 bytes (¡adyacente!)
}
