local ns = vim.api.nvim_create_namespace("complejidad")

local function publicar(buf, funciones, umbral)
  local diags, qf = {}, {}
  vim.api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  for _, f in ipairs(funciones) do
    local alto = f.complejidad > umbral
    -- 1. texto virtual: informacion ambiental, siempre visible y sin exigir nada
    vim.api.nvim_buf_set_extmark(buf, ns, f.sr, 0, {
      virt_text = { { "cc " .. f.complejidad, alto and "WarningMsg" or "Comment" } },
      virt_text_pos = "eol",
    })
    if alto then
      -- 2. diagnostico: un juicio con severidad, junto a los del servidor
      diags[#diags + 1] = { lnum = f.sr, col = f.sc, end_lnum = f.er, end_col = f.ec,
        severity = vim.diagnostic.severity.WARN, source = "complejidad",
        message = ("complejidad %d supera el umbral %d"):format(f.complejidad, umbral) }
      -- 3. quickfix: una agenda navegable con :cnext
      qf[#qf + 1] = { bufnr = buf, lnum = f.sr + 1, col = f.sc + 1, text = "cc " .. f.complejidad }
    end
  end

  vim.diagnostic.set(ns, buf, diags)
  if #qf > 0 then vim.fn.setqflist(qf, "r") end
end

vim.api.nvim_create_user_command("Complejidad", function(opts)
  local buf = vim.api.nvim_get_current_buf()
  publicar(buf, analizar(buf), tonumber(opts.args) or 10)
end, { nargs = "?", desc = "complejidad ciclomatica por funcion" })
