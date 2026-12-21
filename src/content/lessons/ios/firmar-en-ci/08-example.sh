LLAVERO="$RUNNER_TEMP/ci.keychain-db"
CLAVE=$(openssl rand -base64 24)

security create-keychain -p "$CLAVE" "$LLAVERO"
security set-keychain-settings -lut 3600 "$LLAVERO"     # no bloquear durante una hora
security unlock-keychain -p "$CLAVE" "$LLAVERO"
security list-keychains -d user -s "$LLAVERO" $(security list-keychains -d user | tr -d '"')

security import identidad.p12 -k "$LLAVERO" -P "$P12_PASS" -T /usr/bin/codesign
security set-key-partition-list -S apple-tool:,apple: -s -k "$CLAVE" "$LLAVERO"

# Al terminar, pase lo que pase.
trap 'security delete-keychain "$LLAVERO"' EXIT
