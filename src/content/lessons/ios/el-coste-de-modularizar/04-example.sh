# Sintoma habitual de sobre-modularizacion: el enlazado domina la build
xcodebuild -scheme App -destination 'generic/platform=iOS' clean build \
  -showBuildTimingSummary | tail -30
# Si Ld y SwiftDriver suman mas que SwiftCompile, sobran unidades
