time make -j1          # secuencial
time make -j"$(nproc)" # una tarea por núcleo
