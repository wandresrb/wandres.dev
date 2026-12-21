for _, c in ipairs(vim.lsp.get_clients({ bufnr = 0 })) do
  -- attached_buffers guarda, por buffer, el languageId que se negocio
  print(c.name, c.id, c.root_dir, c.attached_buffers[vim.api.nvim_get_current_buf()])
end
