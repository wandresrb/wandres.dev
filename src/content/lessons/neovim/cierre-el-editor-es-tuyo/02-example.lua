-- El inventario de lo que de verdad automatizas, ordenado por densidad
local mapas = vim.api.nvim_get_keymap("n")
print(("mapeos normales definidos: %d"):format(#mapas))

for _, grupo in ipairs(vim.api.nvim_get_autocmds({})) do
  if grupo.group_name and not grupo.group_name:match("^nvim") then
    print(grupo.group_name, grupo.event, grupo.pattern)
  end
end

print(vim.inspect(vim.tbl_keys(vim.api.nvim_get_commands({ builtin = false }))))
