# Toda la carpeta, en un proceso sin interfaz que termina con codigo de salida
nvim --headless -c "PlenaryBustedDirectory tests/ { minimal_init = 'tests/minimal_init.lua' }"

# Un unico archivo, util mientras iteras sobre un fallo concreto
nvim --headless -c "PlenaryBustedFile tests/nucleo_spec.lua"
