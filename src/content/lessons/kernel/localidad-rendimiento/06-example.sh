# Graba las transferencias de cache con modificacion (HITM)
perf c2c record -a -- sleep 10
perf c2c report --stdio

# Y directo de la PMU: fallos que se resuelven en otra cache
perf stat -e node-loads,node-load-misses,LLC-load-misses ./bench
