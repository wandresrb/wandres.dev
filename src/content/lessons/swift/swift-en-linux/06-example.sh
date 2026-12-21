swift sdk install <url-del-artifactbundle>          # SDK estatico para Linux
swift build --swift-sdk x86_64-swift-linux-musl -c release
ldd .build/release/servidor                          # not a dynamic executable
