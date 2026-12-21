vim.g.mapleader = " "                      -- variables globales de Vim
vim.o.number = true                        -- opciones del editor
vim.opt.shortmess:append("I")              -- opciones que son listas
vim.bo.shiftwidth = 2                      -- opción local a ESTE buffer
vim.wo.wrap = false                        -- opción local a ESTA ventana
vim.keymap.set("n", "<leader>w", "<cmd>w<cr>", { desc = "Guardar" })
vim.api.nvim_create_autocmd("BufWritePre", { callback = function() end })
