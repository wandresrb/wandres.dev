use std::sync::atomic::AtomicU64;

#[repr(align(64))]
struct LineaPadded<T>(T);

pub struct ContadoresHpc {
    hilo_a: LineaPadded<AtomicU64>, // garantizado en su propia línea de 64 bytes
    hilo_b: LineaPadded<AtomicU64>, // en una línea de caché distinta
}
