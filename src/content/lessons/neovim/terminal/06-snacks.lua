return {
"folke/snacks.nvim",
priority = 1000,
lazy = false,
opts = {
    picker = { enabled = true },
    explorer = { enabled = true },
    dashboard = { enabled = true },
    indent = { enabled = true },
    notifier = { enabled = true },
    quickfile = { enabled = true },
},
keys = {
    { "<leader>ff", function() Snacks.picker.files() end, desc = "Buscar archivos" },
    { "<leader>fg", function() Snacks.picker.grep() end, desc = "Grep en el proyecto" },
    { "<leader>fb", function() Snacks.picker.buffers() end, desc = "Buffers abiertos" },
    { "<leader>fr", function() Snacks.picker.recent() end, desc = "Archivos recientes" },
    { "<leader>fs", function() Snacks.picker.lsp_symbols() end, desc = "Símbolos del archivo" },
    { "<leader>fd", function() Snacks.picker.diagnostics() end, desc = "Diagnósticos" },
    { "<leader>fh", function() Snacks.picker.help() end, desc = "Ayuda" },
    { "<leader>e",  function() Snacks.explorer() end, desc = "Explorador de archivos" },
},
}
