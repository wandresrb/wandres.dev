# Una prueba completa, sin dependencias, desde la terminal
nvim --headless --clean -u repro.lua \
  -c "lua assert(require('pico').get().autoguardar == false)" \
  -c "lua vim.cmd.Pico() ; assert(vim.bo.filetype == 'markdown')" \
  -c "qa!"

# Con marco de pruebas: recorre el directorio de specs y devuelve codigo de salida
nvim --headless -c "PlenaryBustedDirectory tests/ { minimal_init = 'repro.lua' }"
