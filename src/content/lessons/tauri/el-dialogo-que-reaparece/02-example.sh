# la identidad de la versión publicada y la de la nueva, lado a lado
codesign -dv --verbose=4 /Applications/MiApp.app 2>&1 | grep -E 'Identifier|TeamIdentifier|Authority'
codesign -dv --verbose=4 ./target/release/bundle/macos/MiApp.app 2>&1 | grep -E 'Identifier|TeamIdentifier|Authority'
