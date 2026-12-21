# Ejecutar Lua y salir, sin interfaz y sin configuracion del usuario
nvim --headless -u NONE -c "lua print(vim.version().major)" -c "qa!"

# Arranque limpio pero con los directorios estandar en su sitio
nvim --headless --clean -c "lua print(#vim.api.nvim_list_bufs())" -c "qa!"
