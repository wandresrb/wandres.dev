local sel = require("nvim-treesitter-textobjects.select")
local mov = require("nvim-treesitter-textobjects.move")
local swp = require("nvim-treesitter-textobjects.swap")

local function objeto(captura)
  return function() sel.select_textobject(captura, "textobjects") end
end

for tecla, captura in pairs({
  af = "@function.outer",  ["if"] = "@function.inner",
  ac = "@class.outer",     ic    = "@class.inner",
  aa = "@parameter.outer", ia    = "@parameter.inner",
  al = "@loop.outer",      il    = "@loop.inner",
}) do
  vim.keymap.set({ "x", "o" }, tecla, objeto(captura), { desc = "objeto " .. captura })
end

-- Navegación: usa los prefijos ] y [ que Vim reserva justo para esto.
vim.keymap.set({ "n", "x", "o" }, "]f", function() mov.goto_next_start("@function.outer", "textobjects") end)
vim.keymap.set({ "n", "x", "o" }, "[f", function() mov.goto_previous_start("@function.outer", "textobjects") end)
vim.keymap.set({ "n", "x", "o" }, "]a", function() mov.goto_next_start("@parameter.inner", "textobjects") end)
vim.keymap.set({ "n", "x", "o" }, "[a", function() mov.goto_previous_start("@parameter.inner", "textobjects") end)

-- Intercambiar argumentos sin tocar el ratón.
-- OJO: evita <leader>ca — media internet la usa para la code action del
-- LSP (aquí es gra, pero no invites a la colisión).
vim.keymap.set("n", "<leader>cp", function() swp.swap_next("@parameter.inner") end,     { desc = "mover parametro adelante" })
vim.keymap.set("n", "<leader>cP", function() swp.swap_previous("@parameter.inner") end, { desc = "mover parametro atras" })
