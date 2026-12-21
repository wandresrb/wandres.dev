# forzar un escaneo y leer el informe de sospechosos
echo scan  > /sys/kernel/debug/kmemleak
cat          /sys/kernel/debug/kmemleak

# limpiar la lista actual de sospechosos (tras revisarlos)
echo clear > /sys/kernel/debug/kmemleak
