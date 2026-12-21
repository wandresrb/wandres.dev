# Pipeline de firma y notarización en macOS para un bundle de Tauri
codesign --deep --force --options runtime \
  --sign "Developer ID Application: Tu Empresa (TEAMID)" \
  --entitlements entitlements.plist \
  "dist/bundle/macos/TuApp.app"

# Envío al servicio de notarización de Apple
xcrun notarytool submit "dist/bundle/dmg/TuApp.dmg" \
  --keychain-profile "AC_PASSWORD" --wait

# Grapado del ticket criptográfico en el instalador
xcrun stapler staple "dist/bundle/dmg/TuApp.dmg"
