vim.pack.add({ { src = "https://github.com/zbirenbaum/copilot.lua" } })

require("copilot").setup({
suggestion = {
    auto_trigger = true,
    keymap = {
      accept  = "<M-l>",
      next    = "<M-]>",
      prev    = "<M-[>",
      dismiss = "<C-]>",
    },
},
panel = { enabled = false },
})
