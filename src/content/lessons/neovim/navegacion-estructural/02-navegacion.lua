local mv = require("nvim-treesitter-textobjects.move")

local function salto(fn, captura)
  return function() mv[fn](captura, "textobjects") end
end

vim.keymap.set({ "n", "x", "o" }, "]f", salto("goto_next_start", "@function.outer"))
vim.keymap.set({ "n", "x", "o" }, "]F", salto("goto_next_end", "@function.outer"))
vim.keymap.set({ "n", "x", "o" }, "[f", salto("goto_previous_start", "@function.outer"))
vim.keymap.set({ "n", "x", "o" }, "[F", salto("goto_previous_end", "@function.outer"))
vim.keymap.set({ "n", "x", "o" }, "]a", salto("goto_next_start", "@parameter.inner"))
vim.keymap.set({ "n", "x", "o" }, "]c", salto("goto_next_start", "@class.outer"))
