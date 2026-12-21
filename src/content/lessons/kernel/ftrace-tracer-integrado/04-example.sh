echo function > current_tracer      # elegir el trazador de funciones
echo 1 > tracing_on                 # empezar a capturar
cat trace | head                    # mirar el buffer
echo 0 > tracing_on                 # pausar
echo nop > current_tracer           # apagar y limpiar
