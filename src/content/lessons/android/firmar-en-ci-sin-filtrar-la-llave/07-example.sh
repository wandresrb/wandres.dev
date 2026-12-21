# Verificar el esquema y el certificado del artefacto firmado
apksigner verify --print-certs --verbose app-release.apk

# Para un paquete de aplicacion, comprobar la huella del almacen usado
keytool -list -v -keystore "$KEYSTORE_PATH" -alias "$KEY_ALIAS"
