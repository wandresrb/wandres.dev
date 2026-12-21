# Solo peticiones de bloque mayores de 4 KiB
echo 'bytes > 4096' > events/block/block_rq_issue/filter

# Solo cambios de contexto que dejan una tarea de alta prioridad
echo 'prev_prio < 100' > events/sched/sched_switch/filter

# Combinar condiciones y comparar cadenas con glob
echo 'comm ~ "nginx*" && bytes >= 65536' > events/block/block_rq_issue/filter

echo 0 > events/block/block_rq_issue/filter     # limpiar el filtro
