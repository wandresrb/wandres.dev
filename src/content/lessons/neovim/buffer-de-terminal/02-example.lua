local function abrir_terminal(cmd)
  local buf = vim.api.nvim_create_buf(false, true)
  local win = vim.api.nvim_open_win(buf, true, {   -- true: entra en la ventana
    split = 'below',
    height = math.floor(vim.o.lines * 0.35),
  })
  local chan = vim.fn.jobstart(cmd, {
    term = true,
    cwd = vim.fs.root(0, '.git') or vim.uv.cwd(),
    on_exit = function(_, code)
      vim.schedule(function()
        vim.notify('terminado con código ' .. code)
      end)
    end,
  })
  vim.cmd.startinsert()
  return buf, win, chan
end
