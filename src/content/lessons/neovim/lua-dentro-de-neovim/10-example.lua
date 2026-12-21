vim.cmd("colorscheme habamax")                  -- forma de cadena
vim.cmd.colorscheme("habamax")                  -- forma estructurada
vim.cmd({ cmd = "write", bang = true })         -- control total

local ancho = vim.fn.strdisplaywidth("añadir")  -- funcion de Vimscript
local hay   = vim.fn.executable("rg") == 1      -- devuelve 0 o 1, no booleano
local salida = vim.api.nvim_exec2("verbose set shiftwidth?", { output = true })
