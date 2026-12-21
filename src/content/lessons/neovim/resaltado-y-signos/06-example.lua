-- Un diagnostico completo son tres capas sobre la misma extmark
vim.api.nvim_buf_set_extmark(0, ns, fila, col_ini, {
  end_row = fila,
  end_col = col_fin,
  hl_group = "DiagnosticUnderlineError",
  sign_text = "E",
  sign_hl_group = "DiagnosticSignError",
  virt_text = { { " " .. mensaje, "DiagnosticVirtualTextError" } },
  virt_text_pos = "eol",
  priority = vim.hl.priorities.diagnostics,
})
