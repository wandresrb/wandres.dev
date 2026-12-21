# Capturar el arbol de llamadas de openat durante un comando concreto
trace-cmd record -p function_graph -g __x64_sys_openat -- cat /etc/hostname

# Capturar dos tracepoints mientras corre una carga
trace-cmd record -e sched:sched_switch -e sched:sched_wakeup -- ./mi_carga

# Reproducir lo capturado, ya ordenado por tiempo entre todas las CPU
trace-cmd report | head

# Listar que tracers y eventos ofrece el kernel
trace-cmd list -t         # tracers
trace-cmd list -e sched   # eventos del subsistema sched
