local function formatear(bufnr)
  local lineas = vim.api.nvim_buf_get_lines(bufnr, 0, -1, false)
  local obj = vim.system(
    { 'stylua', '-' },
    { stdin = lineas, text = true, timeout = 2000 }
  ):wait()

  if obj.code ~= 0 then
    return vim.notify(obj.stderr or 'el formateador falló', vim.log.levels.WARN)
  end

  local nuevas = vim.split(obj.stdout, '\n')
  if nuevas[#nuevas] == '' then table.remove(nuevas) end   -- el \n final no es una línea más

  local cursor = vim.api.nvim_win_get_cursor(0)
  vim.api.nvim_buf_set_lines(bufnr, 0, -1, false, nuevas)
  pcall(vim.api.nvim_win_set_cursor, 0, cursor)
end
