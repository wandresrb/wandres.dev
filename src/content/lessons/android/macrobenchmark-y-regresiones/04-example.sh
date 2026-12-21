# Condiciones minimas para que dos ejecuciones sean comparables
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0

# Fijar las frecuencias de los nucleos si el dispositivo lo permite
./gradlew lockClocks

# Comprobar el estado termico antes de dar por buena una tanda
adb shell dumpsys thermalservice | grep -i status
