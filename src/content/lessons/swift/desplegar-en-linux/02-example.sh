swift sdk install \
  https://download.swift.org/swift-6.2-release/static-sdk/swift-6.2-RELEASE_static-linux-0.0.1.artifactbundle.tar.gz

swift build -c release --swift-sdk x86_64-swift-linux-musl
file .build/x86_64-swift-linux-musl/release/Servidor
