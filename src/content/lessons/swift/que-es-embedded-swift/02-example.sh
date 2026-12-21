# Swift convencional, enlazado estatico: el suelo del runtime
swiftc -O -static-stdlib hola.swift -o hola
llvm-size hola      # el orden de magnitud son megabytes
