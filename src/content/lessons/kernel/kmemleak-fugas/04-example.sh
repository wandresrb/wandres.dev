# forzar un barrido y leer la lista de sospechosos
echo scan  > /sys/kernel/debug/kmemleak
cat          /sys/kernel/debug/kmemleak

# limpiar la lista actual (tras revisarla), o volcar un objeto concreto
echo clear         > /sys/kernel/debug/kmemleak
echo dump=0xffff888103a4c800 > /sys/kernel/debug/kmemleak
