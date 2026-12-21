perf record -g --call-graph dwarf ./prog     # perfil con pila de llamadas
perf report --sort=overhead,symbol           # donde se va el tiempo
perf annotate funcion_caliente               # instruccion a instruccion
perf record -e cache-misses -c 10000 ./prog  # muestrear por eventos, no por tiempo
