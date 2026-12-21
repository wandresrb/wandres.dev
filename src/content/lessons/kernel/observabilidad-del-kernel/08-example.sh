# cuantos sitios de funcion puede trazar ftrace, y cuantos hay activos ahora
wc -l /sys/kernel/tracing/available_filter_functions   # decenas de miles
wc -l /sys/kernel/tracing/enabled_functions            # 0 si no trazas nada
