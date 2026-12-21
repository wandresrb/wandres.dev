adb install -r app-debug.apk           # reinstalar conservando datos
adb install -t app-debug.apk           # permitir una compilacion de pruebas
adb install --user 0 app.apk           # instalar en un perfil concreto
adb install-multiple base.apk split_config.arm64_v8a.apk split_config.es.apk

adb uninstall -k com.ejemplo.app       # conservar datos y cache
adb shell pm clear com.ejemplo.app     # borrar datos sin desinstalar
adb shell pm list packages -3          # solo las aplicaciones de terceros
adb shell pm path com.ejemplo.app      # donde vive el apk instalado
adb shell pm grant com.ejemplo.app android.permission.CAMERA
adb shell pm revoke com.ejemplo.app android.permission.CAMERA
