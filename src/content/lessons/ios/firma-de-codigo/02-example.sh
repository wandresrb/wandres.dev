# Identidades de firma realmente disponibles en este llavero.
security find-identity -v -p codesigning

# Que declara el binario ya firmado: equipo, identificador y entitlements.
codesign -dvvv --entitlements :- MiApp.app

# El perfil es un plist firmado con CMS: se puede leer.
security cms -D -i perfil.mobileprovision | plutil -p -
