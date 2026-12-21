# Parar la captura en cuanto llegue una peticion de mas de 1 MiB
echo 'traceoff if bytes > 1048576' > events/block/block_rq_issue/trigger

# Agregar en el kernel: cuantos bytes emite cada proceso, sin sacar cada evento
echo 'hist:key=comm:val=bytes:sort=bytes.descending' \
	> events/block/block_rq_issue/trigger
cat events/block/block_rq_issue/hist
