cat /sys/module/hola/parameters/veces      # leer el valor actual
echo 5 | sudo tee /sys/module/hola/parameters/veces   # cambiarlo EN CALIENTE
