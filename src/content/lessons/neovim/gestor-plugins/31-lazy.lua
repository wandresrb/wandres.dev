require("lazy").setup({
  spec = { { import = "plugins" } },
  performance = {
    reset_packpath = false,   -- vim.pack necesita site en el packpath
    rtp = { reset = false },  -- y sus plugins ya están en el runtimepath
  },
  checker = { enabled = true, notify = false },
  ui = { border = "rounded" },
})
