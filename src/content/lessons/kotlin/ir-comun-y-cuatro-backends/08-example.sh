# Compilar para dos destinos desde el mismo codigo comun.
kotlinc-native src/nativeMain -o app
kotlinc src/jvmMain -d build/classes
