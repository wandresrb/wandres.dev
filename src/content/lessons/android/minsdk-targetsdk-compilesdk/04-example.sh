# Ver el estado de todos los cambios de comportamiento para una app
adb shell dumpsys platform_compat | grep -i com.ejemplo.app

# Activar un cambio concreto aunque tu targetSdk todavia no lo active
adb shell am compat enable NOMBRE_DEL_CAMBIO com.ejemplo.app

# Desactivarlo para aislar si un fallo viene de ahi
adb shell am compat disable NOMBRE_DEL_CAMBIO com.ejemplo.app

# Restaurar el comportamiento que corresponde a tu targetSdk
adb shell am compat reset-all com.ejemplo.app
