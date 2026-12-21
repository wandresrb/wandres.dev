# Construir todo el paquete y cronometrarlo de verdad
time swift build

# Construir un unico objetivo y su subgrafo
time swift build --target PerfilFeature

# Limpio, para comparar peras con peras
swift package clean && time swift build --target PerfilFeature

# Cazar expresiones y funciones patologicas
swift build -Xswiftc -warn-long-expression-type-checking=150 \
            -Xswiftc -warn-long-function-bodies=150
