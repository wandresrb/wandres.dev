# Anade la dependencia y recalcula el grafo entero
elm install elm/http

# Comprueba que el grafo declarado compila de verdad
elm make src/Main.elm --output=/dev/null

# Inspeccionar la interfaz publica de un paquete antes de adoptarlo
elm diff elm/http 1.0.0 2.0.0
