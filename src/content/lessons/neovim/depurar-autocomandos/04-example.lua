-- Inventario legible de todo lo que escucha un evento
local entradas = vim.api.nvim_get_autocmds({ event = "BufWritePre" })
for _, a in ipairs(entradas) do
  print(("[%s] %s -> %s"):format(a.group_name or "sin grupo", a.pattern, a.desc or "sin descripcion"))
end

-- Cuantos autocomandos ha registrado cada grupo (filtro vacio = toda la tabla)
local por_grupo = {}
for _, a in ipairs(vim.api.nvim_get_autocmds({})) do
  local g = a.group_name or "ANONIMO"
  por_grupo[g] = (por_grupo[g] or 0) + 1
end
vim.print(por_grupo)
