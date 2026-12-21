return {
  cmd = {
    "clangd",
    "--background-index",
    "--clang-tidy",              -- diagnósticos de clang-tidy
    "--header-insertion=iwyu",   -- inserta la cabecera dueña del símbolo
    "--completion-style=detailed",
    "--function-arg-placeholders",
  },
  filetypes = { "c", "cpp", "objc", "objcpp", "cuda" },
  root_markers = {
    ".clangd",
    "compile_commands.json",
    "compile_flags.txt",
    ".git",
  },
  init_options = { fallbackFlags = { "-std=c17" } },
}
