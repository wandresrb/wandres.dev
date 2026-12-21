-- Una tecla para varias capturas a la vez
vim.keymap.set({ "n", "x", "o" }, "]o", function()
  mv.goto_next_start({ "@loop.inner", "@loop.outer" }, "textobjects")
end)

-- Y saltos que no salen de textobjects.scm
vim.keymap.set({ "n", "x", "o" }, "]s", function()
  mv.goto_next_start("@local.scope", "locals")
end)
vim.keymap.set({ "n", "x", "o" }, "]z", function()
  mv.goto_next_start("@fold", "folds")
end)
