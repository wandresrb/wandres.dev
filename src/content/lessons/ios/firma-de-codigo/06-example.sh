# Llavero efimero en el agente, para no contaminar el del sistema.
security create-keychain -p "$CLAVE" build.keychain
security import certificado.p12 -k build.keychain -P "$CLAVE_P12" -T /usr/bin/codesign
security set-key-partition-list -S apple-tool:,apple: -s -k "$CLAVE" build.keychain

# Archivar con firma explicita: sin sorpresas ni visitas al portal.
xcodebuild archive -scheme MiApp \
  -archivePath build/MiApp.xcarchive \
  CODE_SIGN_STYLE=Manual \
  PROVISIONING_PROFILE_SPECIFIER=MiApp_AppStore \
  CODE_SIGN_IDENTITY="Apple Distribution"
