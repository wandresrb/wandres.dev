-- 1) El leader ANTES de cargar nada más
vim.g.mapleader = " "
vim.g.maplocalleader = "\\"

-- 2) Opciones, atajos y automatismos
require("config.options")
require("config.keymaps")
require("config.autocmds")

-- 3) Los plugins entran aquí, en la lección 2.2
