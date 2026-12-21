vim.pack.add({
{ src = "https://github.com/mfussenegger/nvim-dap" },
{ src = "https://github.com/nvim-neotest/nvim-nio" },
{ src = "https://github.com/rcarriga/nvim-dap-ui" },
{ src = "https://github.com/theHamsta/nvim-dap-virtual-text" },
})

local dap, dapui = require("dap"), require("dapui")
require("nvim-dap-virtual-text").setup()
dapui.setup()

dap.listeners.before.attach.dapui_config = function() dapui.open() end
dap.listeners.before.launch.dapui_config = function() dapui.open() end
dap.listeners.before.event_terminated.dapui_config = function() dapui.close() end
dap.listeners.before.event_exited.dapui_config = function() dapui.close() end

local map = vim.keymap.set
map("n", "<leader>db", function() dap.toggle_breakpoint() end, { desc = "Breakpoint" })
map("n", "<leader>dc", function() dap.continue() end,          { desc = "Continuar" })
map("n", "<leader>di", function() dap.step_into() end,         { desc = "Step into" })
map("n", "<leader>do", function() dap.step_over() end,         { desc = "Step over" })
map("n", "<leader>du", function() dapui.toggle() end,          { desc = "UI de debug" })
