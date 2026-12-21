# El nombre no se elige: se calcula a partir de los bytes
printf 'hola mundo' | sha256sum
# 0b894166... este resumen es el nombre del dato, y lo es en todas partes

# Cambiar un solo byte produce un nombre completamente distinto
printf 'hola Mundo' | sha256sum
# 5b1e5b8b... ninguna relacion visible con el anterior
