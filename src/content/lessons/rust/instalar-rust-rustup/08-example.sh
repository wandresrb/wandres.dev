rustup target add wasm32-unknown-unknown       # WebAssembly
rustup target add x86_64-unknown-linux-musl    # binario estático para Linux
rustup target add aarch64-apple-darwin         # Apple Silicon
cargo build --target wasm32-unknown-unknown
