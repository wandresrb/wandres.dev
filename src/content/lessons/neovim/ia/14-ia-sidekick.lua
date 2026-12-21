return {
"folke/sidekick.nvim",
opts = {
    cli = {
      mux = { backend = "zellij", enabled = true },  -- o "tmux"
    },
},
keys = {
    { "<leader>aa", function() require("sidekick.cli").toggle() end, desc = "Sidekick: abrir agente" },
    { "<leader>as", function() require("sidekick.cli").select() end, desc = "Sidekick: elegir agente" },
    { "<leader>ap", function() require("sidekick.cli").prompt() end, mode = { "n", "x" }, desc = "Sidekick: prompt con contexto" },
    { "<leader>av", function() require("sidekick.cli").send({ msg = "{selection}" }) end, mode = "x", desc = "Sidekick: enviar selección" },
},
}
