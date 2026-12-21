-- colors/mitema.lua
vim.cmd.highlight("clear")
if vim.fn.exists("syntax_on") == 1 then
  vim.cmd.syntax("reset")
end
vim.g.colors_name = "mitema"

local claro = vim.o.background == "light"
local p = require("mitema.paleta")[claro and "claro" or "oscuro"]
