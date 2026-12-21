# afinidad: MI tarea solo aqui... pero el nucleo 3 sigue siendo publico
taskset -c 3 ./control_rt          # no garantiza exclusividad

# aislamiento: sacar los nucleos 2-5 del reparto general desde el arranque
# (linea de kernel en el gestor de arranque)
isolcpus=domain,managed_irq,2-5 nohz_full=2-5 rcu_nocbs=2-5 irqaffinity=0,1
