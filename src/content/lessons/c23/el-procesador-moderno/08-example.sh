# Optimizacion guiada por perfiles: dos compilaciones y una ejecucion
gcc -O2 -fprofile-generate prog.c -o prog && ./prog carga_representativa
gcc -O2 -fprofile-use -fprofile-correction prog.c -o prog
