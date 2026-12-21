vim.pack.add({
-- plenary ya está en tu pack.add de la lección 3.4 (lazygit); repetirlo es inocuo
{ src = "https://github.com/nvim-lua/plenary.nvim" },
{ src = "https://github.com/olimorris/codecompanion.nvim" },
})

require("codecompanion").setup({
strategies = {
    chat   = { adapter = "anthropic" },
    inline = { adapter = "anthropic" },
},
})

vim.keymap.set({ "n", "v" }, "<leader>ac", "<cmd>CodeCompanionChat Toggle<cr>", { desc = "IA: chat" })
vim.keymap.set({ "n", "v" }, "<leader>ai", "<cmd>CodeCompanion<cr>",            { desc = "IA: edición inline" })
vim.keymap.set({ "n", "v" }, "<leader>aA", "<cmd>CodeCompanionActions<cr>",     { desc = "IA: paleta de acciones" })
