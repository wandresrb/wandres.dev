# Crear el proyecto: genera elm.json y src/
elm init

# Compilar a JavaScript
elm make src/Main.elm --output=app.js

# Modo depuracion: incluye el depurador con historial de mensajes
elm make src/Main.elm --output=app.js --debug

# Produccion: elimina codigo muerto y acorta nombres
elm make src/Main.elm --optimize --output=app.js

# Solo comprobar tipos, sin generar nada
elm make src/Main.elm --output=/dev/null

# Salida estructurada para que la consuma otra herramienta
elm make src/Main.elm --report=json
