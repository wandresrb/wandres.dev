# Localizar la implementacion real y su generacion
rg -n "nvim_buf_set_lines" src/nvim/api/buffer.c
rg -n "nvim_buf_set_lines" build/    # el despachador y los enlaces generados
ls src/nvim/generators/              # gen_api_dispatch.lua y companeros
