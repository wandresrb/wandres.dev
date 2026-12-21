# Una sola tarea
nx build web

# El mismo target en todos los proyectos
nx run-many -t build

# Solo en lo afectado por el diff frente a main
nx affected -t test --base=main
