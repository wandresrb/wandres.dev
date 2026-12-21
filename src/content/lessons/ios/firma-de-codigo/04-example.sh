# Verificacion estricta, igual que la haria el sistema.
codesign --verify --deep --strict --verbose=2 MiApp.app

# Comprobar la aptitud del paquete completo para su destino.
spctl -a -t exec -vv MiApp.app
