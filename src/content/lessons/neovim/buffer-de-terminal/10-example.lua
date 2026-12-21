local estado = { buf = nil, win = nil, chan = nil }

local function alternar()
  if estado.win and vim.api.nvim_win_is_valid(estado.win) then
    return vim.api.nvim_win_hide(estado.win)      -- oculta, no destruye
  end
  if estado.buf and vim.api.nvim_buf_is_valid(estado.buf) then
    estado.win = vim.api.nvim_open_win(estado.buf, true, { split = 'below' })
    return vim.cmd.startinsert()
  end
  estado.buf, estado.win, estado.chan = abrir_terminal({ vim.o.shell })
end
