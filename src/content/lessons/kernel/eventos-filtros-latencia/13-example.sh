echo wakeup_rt > current_tracer
echo 0 > tracing_max_latency
chrt -f 80 ./tarea_critica         # correr con prioridad FIFO 80
cat tracing_max_latency            # peor latencia de despertar, en us
