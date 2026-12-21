function M.cerrar()
  if M.timer then M.timer:stop(); M.timer:close(); M.timer = nil end
  if M.grupo then pcall(api.nvim_del_augroup_by_id, M.grupo); M.grupo = nil end
  if win_viva() then api.nvim_win_close(M.win, true) end
  M.win = nil
end

function M.alternar()
  if win_viva() then return M.cerrar() end
  local origen = api.nvim_get_current_win()
  crear_win(); instalar(); render(origen)
end

api.nvim_create_user_command("PanelInfo", M.alternar, { desc = "alternar el panel" })
return M
