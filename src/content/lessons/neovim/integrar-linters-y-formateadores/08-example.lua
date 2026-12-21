local ns = vim.api.nvim_create_namespace('mi_linter')

local function lintar(bufnr)
  local ruta = vim.api.nvim_buf_get_name(bufnr)
  vim.system({ 'ruff', 'check', '--output-format', 'concise', ruta }, { text = true },
    function(obj)
      vim.schedule(function()
        if not vim.api.nvim_buf_is_valid(bufnr) then return end
        local diags = {}
        for linea in vim.gsplit(obj.stdout or '', '\n', { trimempty = true }) do
          local lnum, col, codigo, msg = linea:match(':(%d+):(%d+): (%S+) (.+)$')
          if lnum then
            diags[#diags + 1] = {
              lnum = tonumber(lnum) - 1,          -- la herramienta cuenta desde 1
              col = tonumber(col) - 1,            -- la API, desde 0
              message = msg,
              code = codigo,
              severity = vim.diagnostic.severity.WARN,
              source = 'ruff',
            }
          end
        end
        vim.diagnostic.set(ns, bufnr, diags)
      end)
    end)
end
