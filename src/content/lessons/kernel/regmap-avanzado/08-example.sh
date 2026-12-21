# volcar todos los registros legibles del dispositivo
cat /sys/kernel/debug/regmap/1-0048/registers

# consultar y forzar el modo solo-cache
cat /sys/kernel/debug/regmap/1-0048/cache_only
