local function recargar(nombre)
  package.loaded[nombre] = nil
  return require(nombre)
end

vim.api.nvim_create_user_command("R", function(o) recargar(o.args) end,
  { nargs = 1, desc = "Recargar un modulo Lua" })
