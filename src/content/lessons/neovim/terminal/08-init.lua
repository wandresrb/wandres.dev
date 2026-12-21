vim.pack.add({ { src = "https://github.com/folke/snacks.nvim" } })

require("snacks").setup({
picker = { enabled = true },
explorer = { enabled = true },
dashboard = { enabled = true },
indent = { enabled = true },
notifier = { enabled = true },
quickfile = { enabled = true },
})

local map = vim.keymap.set
map("n", "<leader>ff", function() Snacks.picker.files() end,       { desc = "Buscar archivos" })
map("n", "<leader>fg", function() Snacks.picker.grep() end,        { desc = "Grep en el proyecto" })
map("n", "<leader>fb", function() Snacks.picker.buffers() end,     { desc = "Buffers abiertos" })
map("n", "<leader>fr", function() Snacks.picker.recent() end,      { desc = "Archivos recientes" })
map("n", "<leader>fs", function() Snacks.picker.lsp_symbols() end, { desc = "Símbolos del archivo" })
map("n", "<leader>fd", function() Snacks.picker.diagnostics() end, { desc = "Diagnósticos" })
map("n", "<leader>fh", function() Snacks.picker.help() end,        { desc = "Ayuda" })
map("n", "<leader>e",  function() Snacks.explorer() end,           { desc = "Explorador de archivos" })
