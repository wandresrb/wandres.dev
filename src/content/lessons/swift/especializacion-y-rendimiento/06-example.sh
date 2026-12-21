# Compilar con optimizacion de modulo completo
swiftc -O -whole-module-optimization Fuente.swift -o binario

# Buscar la especializacion en la tabla de simbolos y desdecodificar el nombre
nm binario | swift demangle | grep -i "specialized"

# Ver la representacion intermedia optimizada
swiftc -O -emit-sil Fuente.swift | grep -A5 "sumar"
