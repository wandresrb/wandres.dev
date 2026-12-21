# Calcula las migraciones necesarias y escribe migrations.json
nx migrate latest

# Aplica las migraciones ya calculadas, revisables antes de confirmar
nx migrate --run-migrations
