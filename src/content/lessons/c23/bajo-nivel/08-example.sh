perf stat ./prog                  # ciclos, fallos de caché, instrucciones
perf record ./prog && perf report # dónde se va el tiempo, línea a línea
