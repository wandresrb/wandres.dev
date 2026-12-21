# 1 · ¿tiene el comprobante adjunto?
stapler validate MiApp.dmg

# 2 · y la definitiva: ¿qué diría el sistema al abrirla?
spctl -a -vvv -t install MiApp.app
