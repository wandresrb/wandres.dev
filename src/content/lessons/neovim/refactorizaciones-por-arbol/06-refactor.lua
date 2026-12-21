local swap = require("nvim-treesitter-textobjects.swap")

vim.keymap.set("n", "<leader>cp", function() swap.swap_next("@parameter.inner") end,
  { desc = "parametro hacia la derecha" })
vim.keymap.set("n", "<leader>cA", function() swap.swap_previous("@parameter.inner") end,
  { desc = "parametro hacia la izquierda" })
vim.keymap.set("n", "<leader>cf", function() swap.swap_next("@function.outer") end,
  { desc = "reordenar funciones" })
