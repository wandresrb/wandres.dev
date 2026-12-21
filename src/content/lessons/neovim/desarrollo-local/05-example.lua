-- lua/pico/dev.lua : recarga completa del arbol de modulos del plugin
local function recargar(raiz)
  for nombre, _ in pairs(package.loaded) do
    if nombre == raiz or nombre:sub(1, #raiz + 1) == raiz .. "." then
      package.loaded[nombre] = nil
    end
  end
  return require(raiz)
end

vim.api.nvim_create_user_command("PicoRecarga", function()
  pcall(vim.api.nvim_del_augroup_by_name, "Pico")   -- retira efectos anteriores
  recargar("pico").setup(vim.g.pico_opts or {})     -- vuelve a construirlos
  vim.notify("pico recargado", vim.log.levels.INFO)
end, { desc = "recarga el plugin en caliente" })
