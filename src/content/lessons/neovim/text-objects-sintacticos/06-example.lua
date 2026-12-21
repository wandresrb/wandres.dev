-- El ambito lexico completo como objeto de texto, desde locals.scm
vim.keymap.set({ "x", "o" }, "as", function()
  sel.select_textobject("@local.scope", "locals")
end, { desc = "ambito" })
