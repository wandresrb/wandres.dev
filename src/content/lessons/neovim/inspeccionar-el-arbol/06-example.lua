local function ruta_sintactica()
  local nodo = vim.treesitter.get_node()
  local partes = {}
  while nodo do
    if nodo:named() then
      table.insert(partes, 1, nodo:type())
    end
    nodo = nodo:parent()
  end
  return table.concat(partes, " > ")
end

vim.api.nvim_create_autocmd({ "CursorMoved", "BufEnter" }, {
  callback = function()
    local ok, ruta = pcall(ruta_sintactica)
    vim.wo.winbar = ok and ruta or ""
  end,
})
