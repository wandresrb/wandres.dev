cat /proc/$(pgrep mi_servidor)/numa_maps
# ...heap anon=262144 dirty=262144 N0=131072 N1=131072  <- repartido 50/50
# ...       anon=524288 dirty=524288 N0=524288           <- TODO en el nodo 0
