# Informe HTML del tiempo por crate y fase de compilacion
cargo build --timings

# Desglose de las fases internas del propio rustc
RUSTFLAGS="-Ztime-passes" cargo +nightly build
