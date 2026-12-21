# Publicacion: modulo completo con optimizacion, el valor por defecto
swiftc -O -whole-module-optimization *.swift -o binario
swift build -c release

# Desarrollo: por lotes, incremental, sin optimizar
swiftc -Onone -enable-batch-mode -c *.swift

# Comprobar que modo esta usando realmente tu proyecto
swift build -c release -Xswiftc -driver-time-compilation 2>&1 | tail -20
