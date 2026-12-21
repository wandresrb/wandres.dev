# SIL recien generado, antes de optimizar: aqui se ve lo que escribiste
swiftc -emit-silgen -Onone Prueba.swift | swift demangle | less

# SIL optimizado: aqui se ve lo que queda de verdad
swiftc -emit-sil -O Prueba.swift | swift demangle | less

# Un nivel mas abajo
swiftc -emit-ir -O Prueba.swift        # LLVM IR
swiftc -emit-assembly -O Prueba.swift  # ensamblador
