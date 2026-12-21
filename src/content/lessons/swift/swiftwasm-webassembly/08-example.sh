swift build --swift-sdk wasm32-unknown-wasi -c release \
  -Xswiftc -Osize \
  -Xswiftc -disable-reflection-metadata \
  -Xlinker --gc-sections
wasm-opt -Os --strip-debug --strip-producers entrada.wasm -o salida.wasm
brotli -q 11 salida.wasm
