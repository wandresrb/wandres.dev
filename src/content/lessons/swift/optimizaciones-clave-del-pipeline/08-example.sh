# La especializacion aparece como una funcion clonada con el tipo en el nombre
swiftc -O -emit-sil Fuente.swift | swift demangle | grep -i "specialized"

# El trafico de conteo de referencias, antes y despues del pipeline
swiftc -Onone -emit-sil Fuente.swift | grep -cE "strong_retain|strong_release|copy_value|destroy_value"
swiftc -O     -emit-sil Fuente.swift | grep -cE "strong_retain|strong_release|copy_value|destroy_value"

# Despacho dinamico superviviente en la funcion caliente
swiftc -O -emit-sil -Xllvm -sil-print-function=rutaCaliente Fuente.swift | grep -E "class_method|witness_method"

# Que pase concreto realizo cada cambio
swiftc -O -emit-sil -Xllvm -sil-print-pass-name Fuente.swift 2>&1 | head -60
