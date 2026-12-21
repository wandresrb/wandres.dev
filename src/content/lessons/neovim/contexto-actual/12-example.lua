local guardado = vim.o.eventignore
vim.o.eventignore = "BufEnter,BufLeave,WinEnter,WinLeave"
local ok, err = pcall(function()
  api.nvim_set_current_win(otra_win)
  vim.cmd("normal! zz")
end)
vim.o.eventignore = guardado
if not ok then error(err) end
