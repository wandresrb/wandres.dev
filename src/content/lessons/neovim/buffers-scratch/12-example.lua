vim.keymap.set("n", "q", function()
  local win = vim.fn.bufwinid(buf)
  if win ~= -1 then api.nvim_win_close(win, true) end
end, { buffer = buf, nowait = true, desc = "cerrar el panel" })
