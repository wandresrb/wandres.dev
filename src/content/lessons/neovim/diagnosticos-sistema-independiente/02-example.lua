local ns = vim.api.nvim_create_namespace("estilo_propio")

local function revisar(bufnr)
  local diags = {}
  for i, linea in ipairs(vim.api.nvim_buf_get_lines(bufnr, 0, -1, false)) do
    local col = linea:find("TODO")
    if col then
      diags[#diags + 1] = {
        lnum = i - 1, col = col - 1, end_col = col + 3,
        severity = vim.diagnostic.severity.HINT,
        source = "estilo", code = "todo-pendiente",
        message = "tarea pendiente sin ticket asociado",
      }
    end
  end
  vim.diagnostic.set(ns, bufnr, diags)   -- reemplaza TODO lo de este namespace
end
