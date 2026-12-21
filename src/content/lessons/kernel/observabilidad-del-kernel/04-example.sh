# CONTAR: cuantas veces ocurre un evento, con perf y los contadores del hardware
perf stat -e 'block:block_rq_issue' -a sleep 5

# SEGUIR: que funciones se ejecutan y en que orden, con ftrace via trace-cmd
trace-cmd record -p function_graph -g submit_bio sleep 1

# MUESTREAR: donde arde la CPU ahora mismo, con perf a 99 Hz
perf record -F 99 -a -g sleep 5

# PROGRAMAR: agregar dentro del kernel sin sacar cada evento, con eBPF
bpftrace -e 'tracepoint:block:block_rq_issue { @[comm] = count(); }'
