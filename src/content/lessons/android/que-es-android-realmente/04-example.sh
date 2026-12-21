# Estado de compilacion de una app instalada
adb shell dumpsys package dexopt | grep -A 3 com.ejemplo.app

# Forzar la compilacion guiada por perfil, como haria el sistema en reposo
adb shell cmd package compile -m speed-profile -f com.ejemplo.app

# Volver al estado de recien instalada, util para medir el arranque en frio
adb shell cmd package compile --reset com.ejemplo.app
