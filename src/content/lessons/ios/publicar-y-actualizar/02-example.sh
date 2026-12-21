# Fijar el suelo de version desde la linea de comandos.
xcodebuild archive -scheme MiApp \
  IPHONEOS_DEPLOYMENT_TARGET=18.0 \
  -archivePath build/MiApp.xcarchive
