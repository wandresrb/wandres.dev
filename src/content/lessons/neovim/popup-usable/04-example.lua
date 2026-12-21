local function cerrar_al_perder_foco(win, buf)
  local grupo = vim.api.nvim_create_augroup("panel_foco_" .. buf, { clear = true })

  vim.api.nvim_create_autocmd({ "WinEnter", "BufEnter" }, {
    group = grupo,
    callback = function()
      if vim.api.nvim_get_current_win() ~= win then cerrar(win, buf) end
    end,
  })

  -- Si la ventana muere por otra via, el grupo debe irse con ella
  vim.api.nvim_create_autocmd("WinClosed", {
    group = grupo,
    pattern = tostring(win),
    callback = function() pcall(vim.api.nvim_del_augroup_by_id, grupo) end,
  })
end
