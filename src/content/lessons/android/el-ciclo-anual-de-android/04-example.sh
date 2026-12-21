# Listar las imagenes de sistema disponibles, previews incluidas
sdkmanager --list | grep system-images

# Crear un emulador con la version en preparacion
avdmanager create avd -n beta -k "system-images;android-37;google_apis;arm64-v8a"
