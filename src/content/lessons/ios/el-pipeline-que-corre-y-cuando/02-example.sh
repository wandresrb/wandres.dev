# Puerta 1: rapido, determinista, sin interfaz grafica.
xcodebuild build-for-testing \
  -scheme MiApp \
  -destination 'platform=iOS Simulator,name=iPhone 17,OS=26.0' \
  -derivedDataPath .derived | xcbeautify

xcodebuild test-without-building \
  -xctestrun .derived/Build/Products/MiApp_iphonesimulator26.0.xctestrun \
  -destination 'platform=iOS Simulator,name=iPhone 17,OS=26.0' \
  -only-testing:MiAppTests \
  -parallel-testing-enabled YES

# Puerta 2: demostrar que la configuracion de release compila de verdad.
xcodebuild archive \
  -scheme MiApp -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath build/Verificacion.xcarchive \
  CODE_SIGNING_ALLOWED=NO
