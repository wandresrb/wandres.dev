local temporizador = nil

local function programar(bufnr)
  if temporizador then
    temporizador:stop()
    temporizador:close()
  end
  temporizador = vim.uv.new_timer()
  temporizador:start(80, 0, vim.schedule_wrap(function()
    if vim.api.nvim_buf_is_valid(bufnr) then
      local win = vim.fn.bufwinid(bufnr)
      if win ~= -1 then
        local alto = vim.api.nvim_win_get_height(win)
        local arriba = math.max(0, vim.fn.line("w0", win) - 1 - alto)
        local abajo = vim.fn.line("w$", win) + alto
        pintar(bufnr, arriba, abajo)
      end
    end
  end))
end
