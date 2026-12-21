if vim.fn.has("nvim-0.10") == 0 then
  vim.notify("mi-plugin requiere Neovim 0.10 o superior", vim.log.levels.ERROR)
  return {}
end
