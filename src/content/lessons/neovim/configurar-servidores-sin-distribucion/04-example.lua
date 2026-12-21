-- lsp/clangd.lua  (devuelve la tabla, sin llamar a vim.lsp.config)
return {
  cmd = { "clangd", "--background-index", "--clang-tidy" },
  filetypes = { "c", "cpp", "objc" },
  root_markers = { "compile_commands.json", ".clangd", ".git" },
}
