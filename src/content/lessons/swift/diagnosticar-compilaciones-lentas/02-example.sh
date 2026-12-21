# Avisos por umbral: funciones y expresiones que tardan de mas
swift build -Xswiftc -Xfrontend -Xswiftc -warn-long-function-bodies=100 \
            -Xswiftc -Xfrontend -Xswiftc -warn-long-expression-type-checking=100

# Coste de cada cuerpo, ordenado de mayor a menor
swiftc -Onone -Xfrontend -debug-time-function-bodies Fuente.swift 2>&1 \
  | grep -oE "^[0-9.]+ms.*" | sort -rn | head -20

# Estadisticas del frontend por fase, en formato legible por herramientas
swiftc -stats-output-dir ./stats -Onone -c *.swift

# Reparto del tiempo entre las invocaciones del conductor
swift build -Xswiftc -driver-time-compilation
