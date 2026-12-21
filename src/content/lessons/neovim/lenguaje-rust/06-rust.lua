vim.g.rustaceanvim = {
  server = {
    default_settings = {
      ["rust-analyzer"] = {
        cargo = { features = "all" },   -- equivale a --all-features
        check = { command = "clippy" }, -- clippy en lugar de cargo check
        procMacro = { enable = true },
      },
    },
  },
}
