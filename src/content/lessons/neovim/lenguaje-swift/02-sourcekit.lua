return {
  cmd = { "xcrun", "sourcekit-lsp" },
  filetypes = { "swift" },
  root_markers = {
    "buildServer.json",
    ".bsp",
    "Package.swift",
    "compile_commands.json",
    ".git",
  },
  capabilities = {
    workspace = {
      didChangeWatchedFiles = { dynamicRegistration = true },
    },
  },
}
