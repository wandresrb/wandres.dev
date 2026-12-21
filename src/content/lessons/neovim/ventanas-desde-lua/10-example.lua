local function es_flotante(w)
  return api.nvim_win_get_config(w).relative ~= ""
end
