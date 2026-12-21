vim.api.nvim_buf_set_extmark(0, ns, 12, 0, {
  virt_lines = {
    { { "  error: no se puede prestar dos veces", "DiagnosticError" } },
    { { "  ayuda: clona el valor o reordena el prestamo", "DiagnosticHint" } },
  },
  virt_lines_above = false,
})
