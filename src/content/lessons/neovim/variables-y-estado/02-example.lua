vim.g.mapleader = " "
vim.g.loaded_netrwPlugin = 1              -- desactiva un plugin incorporado

vim.b.disable_autoformat = true           -- solo este buffer
vim.b[otro_buf].raiz_proyecto = "/srv/app"

vim.env.PATH = vim.fn.stdpath("data") .. "/mason/bin:" .. vim.env.PATH
