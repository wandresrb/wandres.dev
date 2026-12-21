# Arranque en vacio, sin abrir ningun fichero
nvim --startuptime /tmp/inicio.log +q

# Arranque abriendo un fichero real: mide lo que de verdad haces
nvim --startuptime /tmp/inicio-rust.log +q src/main.rs

# Linea base del nucleo: sin configuracion, sin plugins, sin shada
nvim --clean --startuptime /tmp/base.log +q
