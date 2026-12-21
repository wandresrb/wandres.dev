# samply: perfila un binario y abre la interfaz de Firefox Profiler.
cargo build --release
samply record ./target/release/mi_servicio
