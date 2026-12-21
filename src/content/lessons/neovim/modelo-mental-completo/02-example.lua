-- Capa 1: libuv, el mismo bucle que espera tus teclas
print(vim.uv.uptime(), vim.uv.os_uname().sysname)
-- Capa 3: el estado del automata en este instante
print(vim.inspect(vim.api.nvim_get_mode()))
-- Capa 4: las estructuras del nucleo
print(#vim.api.nvim_list_bufs(), #vim.api.nvim_list_wins())
-- Capa 5: la superficie generada
print(vim.api.nvim_get_api_info()[2].version.api_level)
-- Capa 6: los canales abiertos, incluida tu propia interfaz
print(vim.inspect(vim.api.nvim_list_chans()))
-- Capa 7: lo cargado, sin distinguir runtime de plugin ni de config
print(vim.inspect(vim.tbl_keys(package.loaded)))
