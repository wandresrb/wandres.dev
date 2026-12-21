local sel = require("nvim-treesitter-textobjects.select")

local function objeto(captura)
  return function() sel.select_textobject(captura, "textobjects") end
end

for tecla, captura in pairs({
  af = "@function.outer",  ["if"] = "@function.inner",
  ac = "@class.outer",     ic     = "@class.inner",
  aa = "@parameter.outer", ia     = "@parameter.inner",
}) do
  vim.keymap.set({ "x", "o" }, tecla, objeto(captura), { desc = "objeto " .. captura })
end
