turbo run build --concurrency=4     # techo de tareas simultaneas
turbo run build --concurrency=100%  # una por nucleo logico
turbo run lint --parallel           # ignora dependsOn, util solo para tareas independientes
