vim.pack.add({ { src = "https://github.com/folke/sidekick.nvim" } })

require("sidekick").setup({
cli = {
    mux = { backend = "zellij", enabled = true },
},
})

vim.keymap.set("n", "<leader>aa", function() require("sidekick.cli").toggle() end, { desc = "Sidekick: abrir agente" })
vim.keymap.set("n", "<leader>as", function() require("sidekick.cli").select() end, { desc = "Sidekick: elegir agente" })
vim.keymap.set({ "n", "x" }, "<leader>ap", function() require("sidekick.cli").prompt() end, { desc = "Sidekick: prompt con contexto" })
vim.keymap.set("x", "<leader>av", function() require("sidekick.cli").send({ msg = "{selection}" }) end, { desc = "Sidekick: enviar selección" })
