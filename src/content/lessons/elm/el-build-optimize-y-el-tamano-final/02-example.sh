# Desarrollo: mensajes de error legibles y depurador disponible
elm make src/Main.elm --output=elm.js

# Produccion: sin modulo de depuracion, con supresiones habilitadas
elm make src/Main.elm --optimize --output=elm.js
