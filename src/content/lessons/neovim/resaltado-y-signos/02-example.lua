local ns = vim.api.nvim_create_namespace("demo.hl")

vim.api.nvim_buf_set_extmark(0, ns, 8, 4, {
  end_row = 8,
  end_col = 17,
  hl_group = "IncSearch",
  priority = 200,
})
