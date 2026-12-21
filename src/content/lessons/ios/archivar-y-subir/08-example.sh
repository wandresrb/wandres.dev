# Validar contra los servidores antes de comprometer la subida.
xcrun altool --validate-app \
  -f build/export/MiApp.ipa -t ios \
  --apiKey "$CLAVE_API" --apiIssuer "$EMISOR_API"

# Subir con clave de la API, sin sesion interactiva ni contrasenas de persona.
xcrun altool --upload-app \
  -f build/export/MiApp.ipa -t ios \
  --apiKey "$CLAVE_API" --apiIssuer "$EMISOR_API"
