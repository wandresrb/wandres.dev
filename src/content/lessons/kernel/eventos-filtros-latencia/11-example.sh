echo irqsoff > current_tracer
echo 0 > tracing_max_latency     # poner el maximo a cero para empezar limpio
echo 1 > tracing_on
# ... reproducir la carga ...
cat tracing_max_latency          # el peor caso en microsegundos, p.ej. 142
cat trace                        # la traza EXACTA que produjo ese maximo
