print(vim.bo)                       --> table: 0x7f9c...   inservible
vim.print(vim.bo.filetype, vim.bo.shiftwidth)
vim.print(vim.api.nvim_get_mode())  --> { blocking = false, mode = "n" }

local texto = vim.inspect(config, { depth = 2, newline = " ", indent = "" })
vim.notify(texto, vim.log.levels.DEBUG)
