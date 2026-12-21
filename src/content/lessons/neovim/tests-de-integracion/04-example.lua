local function teclas(cadena, modo)
  local bytes = vim.api.nvim_replace_termcodes(cadena, true, false, true)
  vim.api.nvim_feedkeys(bytes, modo or "x", false)      -- la x ejecuta ya, sin ella solo encola
end

teclas("ihola mundo<Esc>")             -- entra en insercion, escribe y vuelve a normal
teclas("<leader>rn", "m")              -- con remapeo, para ejercitar un mapeo propio
