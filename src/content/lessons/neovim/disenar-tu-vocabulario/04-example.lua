local function ocupada(modo, lhs)
  local objetivo = vim.fn.keytrans(vim.keycode(lhs))
  for _, m in ipairs(vim.api.nvim_get_keymap(modo)) do
    if vim.fn.keytrans(m.lhs) == objetivo then
      return m.desc or m.rhs or 'mapeo sin descripción'
    end
  end
end

print(ocupada('n', 'grn'))
