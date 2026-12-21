gcc main.o -L. -lutil -Wl,-Map=prog.map -o prog
sort -k2 -n prog.map | tail -20     # las contribuciones mas gordas
size --format=sysv prog             # reparto por sección del binario final
