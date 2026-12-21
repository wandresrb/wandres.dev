-- ~/.config/nvim/lua/config/clangd.lua
vim.lsp.config('clangd', {
  cmd = {
    'clangd',
    '--background-index',        -- indexa el proyecto entero en segundo plano
    '--clang-tidy',              -- diagnosticos de clang-tidy en vivo
    '--completion-style=detailed',
    '--header-insertion=iwyu',   -- inserta el include correcto al completar
    '--function-arg-placeholders',
  },
  filetypes = { 'c', 'cpp' },
  root_markers = { 'compile_commands.json', 'compile_flags.txt', '.git' },
})

vim.lsp.enable('clangd')
