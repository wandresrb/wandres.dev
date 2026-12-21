-- API cruda: heredera de Vimscript, recursiva salvo que digas lo contrario
vim.api.nvim_set_keymap('n', '<leader>w', ':write<CR>', { noremap = true, silent = true })

-- Envoltorio de Lua: no recursivo por defecto
vim.keymap.set('n', '<leader>w', '<Cmd>write<CR>', { silent = true, desc = 'Guardar' })

-- La excepción legítima: alcanzar un mapeo <Plug> de un plugin exige recursión
vim.keymap.set('n', 'ga', '<Plug>(EasyAlign)', { remap = true, desc = 'Alinear' })
