vim.keymap.set({ "x", "o" }, "at", function()
  require("nvim-treesitter-textobjects.select").select_textobject("@test.outer", "textobjects")
end, { desc = "bloque de prueba completo" })
