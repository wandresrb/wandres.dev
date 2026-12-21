# Arbol sintactico sin tipos, y arbol ya tipado tras la fase semantica
swiftc -dump-parse Fuente.swift
swiftc -dump-ast Fuente.swift

# SIL en bruto recien generado, y SIL canonico tras lo garantizado
swiftc -emit-silgen Fuente.swift
swiftc -Onone -emit-sil Fuente.swift

# SIL despues de todos los pases de optimizacion
swiftc -O -emit-sil Fuente.swift

# Representacion de LLVM y ensamblador final
swiftc -O -emit-ir Fuente.swift
swiftc -O -S Fuente.swift

# Ver que pase concreto transforma una funcion, y desdecodificar nombres
swiftc -O -emit-sil -Xllvm -sil-print-function=miFuncion Fuente.swift
swiftc -O -emit-ir Fuente.swift | swift demangle
