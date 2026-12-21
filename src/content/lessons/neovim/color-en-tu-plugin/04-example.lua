local function aplicar()
  for nombre, destino in pairs(grupos) do
    vim.api.nvim_set_hl(0, nombre, { link = destino, default = true })
  end
end
