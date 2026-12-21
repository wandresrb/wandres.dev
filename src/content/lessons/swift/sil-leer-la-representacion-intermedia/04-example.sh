# SIL en bruto: lo mas cercano al fuente, util para entender la bajada
swiftc -emit-silgen Fuente.swift | swift demangle > bruto.sil

# SIL canonico sin optimizar y SIL tras el pipeline de optimizacion
swiftc -Onone -emit-sil Fuente.swift | swift demangle > canonico.sil
swiftc -O     -emit-sil Fuente.swift | swift demangle > optimizado.sil

# Aislar una sola funcion en lugar de leer el modulo entero
swiftc -O -emit-sil -Xllvm -sil-print-function=doble Fuente.swift

# Contar el trafico de conteo de referencias de un cuerpo concreto
grep -cE "copy_value|destroy_value|strong_retain|strong_release" optimizado.sil
