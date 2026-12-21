# Un build de produccion sobre un grafo grande, comparado
# Rollup en JavaScript, un solo hilo
time rollup -c        # decenas de segundos

# Rolldown en Rust, repartido entre nucleos
time rolldown -c      # unos pocos segundos
