# 1 · tus comandos
grep -c '#\[tauri::command\]' -r src-tauri/src

# 2 · los permisos concedidos, uno por línea
cat src-tauri/capabilities/*.json | grep -o '"[a-z-]*:[a-z-]*"' | sort -u

# 3 · qué comandos concede cada permiso
cd src-tauri && cargo tauri permission ls
