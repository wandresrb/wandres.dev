local info = vim.api.nvim_get_all_options_info()

-- El ambito de una opcion concreta, sin abrir la documentacion
print(info.tabstop.scope)          -- buf
print(info.wrap.scope)             -- win
print(info.ignorecase.scope)       -- global
print(info.undolevels.global_local)  -- true

-- Todas las opciones de ventana, ordenadas
local ventana = {}
for nombre, meta in pairs(info) do
  if meta.scope == "win" then ventana[#ventana + 1] = nombre end
end
table.sort(ventana)
vim.print(ventana)

-- Que he cambiado yo respecto del valor por defecto
local tocadas = vim.tbl_filter(function(n) return info[n].was_set end, vim.tbl_keys(info))
table.sort(tocadas)
vim.print(tocadas)

-- Para una sola opcion, con contexto de buffer o ventana
vim.print(vim.api.nvim_get_option_info2("formatoptions", { buf = 0 }))
