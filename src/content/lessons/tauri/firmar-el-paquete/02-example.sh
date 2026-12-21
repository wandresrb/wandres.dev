# 1 · la firma es válida y el árbol está completo
codesign --verify --deep --strict --verbose=2 MiApp.app

# 2 · qué identidad, qué derechos y si está endurecido
codesign -dv --entitlements - --verbose=4 MiApp.app

# 3 · y lo que de verdad importa: qué diría el sistema al abrirla
spctl -a -vvv -t install MiApp.app
