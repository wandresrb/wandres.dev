# Generar un keystore propio, con validez larga y clave fuerte
keytool -genkeypair -v \
  -keystore subida.jks -alias subida \
  -keyalg RSA -keysize 4096 -validity 10000

# Ver la huella del certificado que hay dentro
keytool -list -v -keystore subida.jks -alias subida

# Comprobar con qué certificado esta firmado un paquete ya construido
apksigner verify --print-certs --verbose app-release.apk
