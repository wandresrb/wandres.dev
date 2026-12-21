local function cerrar(win, buf)
  if win and vim.api.nvim_win_is_valid(win) then
    vim.api.nvim_win_close(win, true)          -- force = true: cierra aunque este modificado
  end
  if buf and vim.api.nvim_buf_is_valid(buf) then
    vim.api.nvim_buf_delete(buf, { force = true })
  end
end

local function asignar_cierres(win, buf)
  local opts = { buffer = buf, nowait = true, silent = true, desc = "cerrar el panel" }
  for _, tecla in ipairs({ "q", "<Esc>" }) do
    vim.keymap.set("n", tecla, function() cerrar(win, buf) end, opts)
  end
end
