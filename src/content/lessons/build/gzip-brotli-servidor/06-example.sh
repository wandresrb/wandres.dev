# Precomprimir en el build: se calcula una vez, se sirve mil veces
app.js        # minificado, lo que despliegas
app.js.br     # brotli nivel 11, para clientes que aceptan br
app.js.gz     # gzip de respaldo para el resto
