local generacion = {}

local function lintar(bufnr)
  generacion[bufnr] = (generacion[bufnr] or 0) + 1
  local mia = generacion[bufnr]                  -- capturada en el closure (7.3)

  ejecutar({ 'ruff', 'check', vim.api.nvim_buf_get_name(bufnr) }, { text = true },
    function(obj)
      vim.schedule(function()
        if generacion[bufnr] ~= mia then return end   -- llegó tarde: a la basura
        if not vim.api.nvim_buf_is_valid(bufnr) then return end
        publicar(bufnr, obj)
      end)
    end)
end
