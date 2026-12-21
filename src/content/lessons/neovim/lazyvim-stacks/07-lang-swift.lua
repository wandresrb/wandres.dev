return {
  {
    "neovim/nvim-lspconfig",
    opts = {
      servers = {
        sourcekit = {
          mason = false, -- no está en Mason: viene con la toolchain de Xcode
          cmd = { "xcrun", "sourcekit-lsp" },
          filetypes = { "swift" },
          root_markers = { "buildServer.json", "Package.swift", ".git" },
        },
      },
    },
  },
  -- formateo con swift-format vía conform (LazyVim ya lo trae)
  {
    "conform.nvim",
    opts = { formatters_by_ft = { swift = { "swift_format" } } },
  },
  -- el parser, por la opción de la spec de LazyVim
  {
    "nvim-treesitter/nvim-treesitter",
    opts = { ensure_installed = { "swift" } },
  },
}
