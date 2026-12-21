# Fijar ambos numeros desde la linea de comandos, sin tocar el proyecto a mano.
xcodebuild archive -scheme MiApp \
  MARKETING_VERSION=2.4.1 \
  CURRENT_PROJECT_VERSION=$CI_BUILD_NUMBER \
  -archivePath build/MiApp.xcarchive
