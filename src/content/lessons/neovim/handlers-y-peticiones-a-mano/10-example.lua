-- Todos los simbolos del buffer, ordenados por profundidad, a una lista propia
vim.lsp.buf_request(0, "textDocument/documentSymbol",
  { textDocument = vim.lsp.util.make_text_document_params(0) },
  function(err, result)
    if err or not result then return end
    local plano = {}
    local function aplanar(nodos, nivel)
      for _, s in ipairs(nodos or {}) do
        local r = s.range or s.location.range
        plano[#plano + 1] = {
          bufnr = 0, lnum = r.start.line + 1, col = r.start.character + 1,
          text = ("%s%s"):format(("  "):rep(nivel), s.name),
        }
        aplanar(s.children, nivel + 1)
      end
    end
    aplanar(result, 0)
    vim.fn.setqflist(plano, "r")
    vim.cmd.copen()
  end)
