swift sdk install <url-del-sdk-de-webassembly>
swift sdk list
swift build --swift-sdk wasm32-unknown-wasi -c release
wasmtime .build/release/mi-programa.wasm
