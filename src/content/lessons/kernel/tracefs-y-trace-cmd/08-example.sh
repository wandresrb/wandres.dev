mkdir /sys/kernel/tracing/instances/miapp
cd /sys/kernel/tracing/instances/miapp
echo 1 > events/block/block_rq_issue/enable   # solo en esta instancia
cat trace                                      # buffer propio, sin interferencias
# al terminar:
rmdir /sys/kernel/tracing/instances/miapp
