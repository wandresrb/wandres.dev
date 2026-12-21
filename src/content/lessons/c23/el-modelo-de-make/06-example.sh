touch parser.h && make      # reconstruye todo lo que declare depender de ella
make -t                     # marca los objetivos como actualizados sin construir
make -B                     # fuerza la reconstruccion ignorando marcas de tiempo
make -j"$(nproc)"           # recorre ramas independientes del grafo en paralelo
