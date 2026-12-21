# macos-latest    -> swift test
# ubuntu-latest   -> swift test  y  swift build --swift-sdk x86_64-swift-linux-musl
# windows-latest  -> swift test
# trabajo aparte  -> swift build --swift-sdk wasm32-unknown-wasi
swift test --enable-code-coverage -Xswiftc -warnings-as-errors
