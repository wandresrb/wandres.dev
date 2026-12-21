# Repartir la memoria de un proceso entre todos los nodos
numactl --interleave=all ./mi_servidor

# Anclar CPU y memoria al nodo 1: maxima localidad
numactl --cpunodebind=1 --membind=1 ./trabajo_hpc
