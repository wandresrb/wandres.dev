# ¿está MGLRU compilado y activo?
cat /sys/kernel/mm/lru_gen/enabled     # bitmask, 0x0007 = todo activado
echo y > /sys/kernel/mm/lru_gen/enabled
# estado por nodo y por memcg, con histograma de generaciones
cat /sys/kernel/debug/lru_gen
