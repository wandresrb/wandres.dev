# Desarrollo: nombres intactos y depurador disponible
elm make src/Main.elm --output=app.js

# Produccion: transformaciones activadas y depuracion prohibida
elm make src/Main.elm --optimize --output=elm.js
