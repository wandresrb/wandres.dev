# Panoramica: repite cinco veces y da media con desviacion
perf stat -r 5 ./prog

# Hipotesis concretas, un grupo de eventos por hipotesis
perf stat -e cycles,instructions,branches,branch-misses ./prog
perf stat -e cache-references,cache-misses,LLC-load-misses ./prog
perf stat -e dTLB-load-misses,iTLB-load-misses,page-faults ./prog

# En Intel: reparto del cuello de botella en cuatro categorias
perf stat --topdown ./prog
