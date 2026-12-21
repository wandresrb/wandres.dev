# lectura fria: viene del disco
$ sync && echo 3 | sudo tee /proc/sys/vm/drop_caches
$ time cat pelicula.mkv > /dev/null      # real 4.1s

# lectura caliente: ya esta todo en RAM
$ time cat pelicula.mkv > /dev/null      # real 0.2s
