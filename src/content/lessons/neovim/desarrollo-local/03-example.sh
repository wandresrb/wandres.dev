# Comprobar que el editor esta leyendo TU carpeta y no una copia descargada
nvim --headless -c 'lua vim.print(vim.api.nvim_get_runtime_file("lua/pico/init.lua", true))' -c q
