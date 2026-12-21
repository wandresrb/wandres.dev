local function programar(origen)
  if not M.timer then M.timer = assert(vim.uv.new_timer()) end
  M.timer:stop()
  M.timer:start(60, 0, vim.schedule_wrap(function() render(origen) end))
end

local function instalar()
  M.grupo = api.nvim_create_augroup("PanelInfo", { clear = true })
  api.nvim_create_autocmd(
    { "CursorMoved", "BufEnter", "WinEnter", "TextChanged" },
    { group = M.grupo, callback = function()
        local w = api.nvim_get_current_win()
        if w ~= M.win then programar(w) end
      end })
  api.nvim_create_autocmd("WinClosed", {
    group = M.grupo,
    pattern = tostring(M.win),   -- WinClosed usa el winid como patron
    callback = function() M.cerrar() end,
  })
end
