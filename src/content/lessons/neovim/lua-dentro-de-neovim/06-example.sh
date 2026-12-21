nvim -l ./scripts/generar.lua --salida build/
nvim --headless -c "lua require('mi.tarea').run()" -c "qa!"
