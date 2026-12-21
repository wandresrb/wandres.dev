# un canal de pruebas, sin tocar el fichero base
bun run tauri build -c src-tauri/tauri.beta.conf.json

# o un cambio puntual, en línea
bun run tauri build -c '{"bundle":{"targets":["nsis"]}}'
