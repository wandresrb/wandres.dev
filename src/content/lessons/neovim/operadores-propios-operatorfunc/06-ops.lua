function M.contar(kind)
  if kind == nil then
    vim.go.operatorfunc = "v:lua.require'dios.ops'.contar"
    return 'g@'
  end
  local tipos = { char = 'v', line = 'V', block = vim.keycode('<C-v>') }
  local trozos = vim.fn.getregion(vim.fn.getpos("'["), vim.fn.getpos("']"), { type = tipos[kind] })
  local texto = table.concat(trozos, '\n')
  local palabras = select(2, texto:gsub('%S+', ''))
  vim.notify(('%d líneas, %d palabras, %d bytes'):format(#trozos, palabras, #texto))
end
