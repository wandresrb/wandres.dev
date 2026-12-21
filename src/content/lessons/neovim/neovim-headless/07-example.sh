# Modo comandos: util cuando necesitas el arranque completo y comandos de usuario
nvim --headless -u tests/minimal_init.lua -c "PlenaryBustedDirectory tests/" -c "qa!"

# Interprete de Lua: script directo con argumentos, salida por stdout, sin comandos
nvim -l tests/ejecutar.lua --patron nucleo
