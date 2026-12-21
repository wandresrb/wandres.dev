cd /sys/kernel/tracing
echo 1 > events/block/block_rq_issue/enable   # un evento
echo 'sched:sched_wakeup' >> set_event         # anadir por nombre
echo 'irq:*' >> set_event                       # toda la familia irq
cat set_event                                    # ver lo activo
echo > set_event                                 # apagar todo de golpe
