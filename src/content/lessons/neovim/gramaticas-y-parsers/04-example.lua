-- Instalar y mantener parsers con nvim-treesitter (rama main)
require("nvim-treesitter").install({ "lua", "rust", "c", "markdown" })

-- Version sincrona para bootstrap: espera como maximo cinco minutos
require("nvim-treesitter").install({ "lua", "rust" }):wait(300000)

-- Que hay instalado y desde donde se cargan los binarios
vim.print(require("nvim-treesitter").get_installed("parsers"))
vim.print(vim.api.nvim_get_runtime_file("parser/*", true))
