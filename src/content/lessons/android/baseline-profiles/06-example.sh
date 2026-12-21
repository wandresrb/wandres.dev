# Estado de compilacion del paquete en el dispositivo
adb shell dumpsys package dexopt | grep -A 3 com.ejemplo.app

# Forzar la compilacion con el perfil empaquetado para probar en local
adb shell cmd package compile -f -m speed-profile com.ejemplo.app

# Volver al estado de instalacion limpia
adb shell cmd package compile --reset com.ejemplo.app
