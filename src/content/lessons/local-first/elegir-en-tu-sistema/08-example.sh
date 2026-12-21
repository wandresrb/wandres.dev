# Mide en tu hardware, no en el articulo de otro, y en los dos regimenes
time openssl sha256 /tmp/prueba.bin
time b3sum --num-threads 1 /tmp/prueba.bin
time b3sum /tmp/prueba.bin
