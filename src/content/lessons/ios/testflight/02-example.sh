# Subir la compilacion y dejarla disponible para el reparto de beta.
xcrun altool --upload-app -f build/export/MiApp.ipa -t ios \
  --apiKey "$CLAVE_API" --apiIssuer "$EMISOR_API"

# El estado de procesamiento se consulta contra la API, no mirando la web.
curl -H "Authorization: Bearer $TOKEN_JWT" \
  "https://api.appstoreconnect.apple.com/v1/builds?filter[app]=$ID_APP&limit=5"
