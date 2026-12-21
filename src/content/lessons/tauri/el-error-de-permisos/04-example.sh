# 1 · qué permisos existen para eso, y cuál es el más estrecho que sirve
cd src-tauri && cargo tauri permission ls | grep dialog

# 2 · qué tienes concedido hoy
cat src-tauri/capabilities/*.json | grep dialog
