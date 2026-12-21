trace-cmd start -e sched:sched_switch -e block:block_rq_issue  # empezar a capturar
# ... esperar a que el sintoma asome en produccion ...
trace-cmd stop                                                  # congelar los buffers
trace-cmd extract                                               # volcar a trace.dat
trace-cmd stat                                                  # que hay activo y si se pierden eventos
trace-cmd reset                                                 # dejar tracefs limpio
