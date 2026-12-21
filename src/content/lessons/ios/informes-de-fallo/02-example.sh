# Que UUID espera el informe y que UUID tiene mi paquete de simbolos
grep -A2 "Binary Images" informe.ips | head -5
dwarfdump --uuid MiApp.app.dSYM

# Traducir una direccion concreta a archivo y linea
atos -arch arm64 -o MiApp.app.dSYM/Contents/Resources/DWARF/MiApp \
     -l 0x1000e4000 0x1000f1a2c
