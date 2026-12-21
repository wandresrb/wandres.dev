# Volcar el codigo que generan todas las macros del paquete
swift build -Xswiftc -dump-macro-expansions 2>&1 | tee expansiones.txt

# Aislar lo generado para una feature concreta
grep -n -A 30 "Contador" expansiones.txt
