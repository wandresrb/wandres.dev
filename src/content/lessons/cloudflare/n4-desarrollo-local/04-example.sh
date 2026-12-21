# usar un directorio de estado propio, compartido entre dev y los subcomandos
wrangler dev --persist-to ./.data

# sembrar la base local antes de arrancar
wrangler d1 execute app --local --file ./seed.sql

# empezar de cero: basta con borrar el estado
rm -rf .wrangler/state
