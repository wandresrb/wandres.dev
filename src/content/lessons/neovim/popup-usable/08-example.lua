local function geometria(prop_ancho, prop_alto)
  local ancho = math.max(20, math.min(math.floor(vim.o.columns * prop_ancho), vim.o.columns - 4))
  local alto  = math.max(3,  math.min(math.floor(vim.o.lines   * prop_alto),  vim.o.lines - 6))
  return {
    relative = "editor", width = ancho, height = alto,
    row = math.floor((vim.o.lines - alto) / 2) - 1,
    col = math.floor((vim.o.columns - ancho) / 2),
  }
end

vim.api.nvim_create_autocmd("VimResized", {
  group = grupo,
  callback = function()
    if vim.api.nvim_win_is_valid(win) then
      vim.api.nvim_win_set_config(win, geometria(0.8, 0.8))
    end
  end,
})
