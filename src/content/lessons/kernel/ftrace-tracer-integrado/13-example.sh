echo function > current_tracer
echo 'tcp_*' > set_ftrace_filter     # solo funciones de TCP
echo 'tcp_metrics_*' >> set_ftrace_notrace  # menos estas
cat set_ftrace_filter                # ver que quedo activo
echo > set_ftrace_filter             # vaciar: volver a todas
