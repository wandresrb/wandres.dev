-- i inserta normalmente, pero en una línea vacía sangra primero
vim.keymap.set('n', 'i', function()
  if vim.api.nvim_get_current_line():match('^%s*$') then
    return '"_cc'
  end
  return 'i'
end, { expr = true, desc = 'Insertar respetando la sangría en líneas vacías' })

-- n y N siempre avanzan y retroceden, sin importar si buscaste con / o con ?
vim.keymap.set({ 'n', 'x', 'o' }, 'n', function()
  return vim.v.searchforward == 1 and 'n' or 'N'
end, { expr = true, desc = 'Siguiente coincidencia, siempre hacia adelante' })

vim.keymap.set({ 'n', 'x', 'o' }, 'N', function()
  return vim.v.searchforward == 1 and 'N' or 'n'
end, { expr = true, desc = 'Coincidencia anterior, siempre hacia atrás' })
