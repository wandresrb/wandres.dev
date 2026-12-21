# Suelo del nucleo, sin ninguna configuracion
nvim --clean --startuptime /tmp/base.log +q
tail -3 /tmp/base.log

# Tu configuracion completa
nvim --startuptime /tmp/mio.log +q
tail -3 /tmp/mio.log
