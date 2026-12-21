# Corrida en seco que imprime el hash y su desglose sin ejecutar la tarea.
# En Turborepo:
turbo run build --dry=json > corrida-a.json

# ...repite tras el cambio inexplicado...
turbo run build --dry=json > corrida-b.json

# La diferencia entre ambos desgloses aisla la entrada que movio la clave.
diff corrida-a.json corrida-b.json
