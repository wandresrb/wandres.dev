# Medir el TTFB de una URL sin descargar el cuerpo entero
curl -w "TTFB: %{time_starttransfer}s\n" -o /dev/null -s https://mi-sitio.dev
