# apilar la pila del kernel cuando una peticion supere 1 MiB
echo 'stacktrace if bytes > 1048576' > events/block/block_rq_issue/trigger
# retirar ese mismo trigger
echo '!stacktrace if bytes > 1048576' > events/block/block_rq_issue/trigger
