# Genera el indice de etiquetas del directorio doc de tu plugin
nvim --headless -c "helptags ~/dev/pico.nvim/doc" -c q

# O, dentro del editor, para todas las rutas del runtimepath
:helptags ALL
