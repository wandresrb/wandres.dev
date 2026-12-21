# el tamaño del binario, antes y después de cada ajuste
ls -lh src-tauri/target/release/mi-app

# y de dónde sale el peso, dependencia por dependencia
cargo install cargo-bloat && cargo bloat --release --crates
