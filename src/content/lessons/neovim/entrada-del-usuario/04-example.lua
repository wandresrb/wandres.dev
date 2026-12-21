local original = vim.ui.select

vim.ui.select = function(items, opts, on_choice)
  -- Delegar en la implementacion previa cuando no aportamos nada
  if #items > 200 or opts.kind == "codeaction" then
    return original(items, opts, on_choice)
  end

  local format = opts.format_item or tostring
  local lineas = vim.tbl_map(format, items)
  local buf = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, lineas)
  vim.bo[buf].modifiable = false

  local ancho = 0
  for _, l in ipairs(lineas) do ancho = math.max(ancho, #l + 4) end
  local win = vim.api.nvim_open_win(buf, true, {
    relative = "cursor", row = 1, col = 0,
    width = math.min(ancho, vim.o.columns - 8),
    height = math.min(#lineas, 12),
    style = "minimal", border = "rounded",
    title = opts.prompt and (" " .. opts.prompt .. " ") or nil,
  })

  local respondido = false
  local function responder(idx)
    if respondido then return end
    respondido = true
    if vim.api.nvim_win_is_valid(win) then vim.api.nvim_win_close(win, true) end
    on_choice(idx and items[idx] or nil, idx)
  end

  vim.keymap.set("n", "<CR>", function()
    responder(vim.api.nvim_win_get_cursor(win)[1])
  end, { buffer = buf, nowait = true })
  for _, tecla in ipairs({ "q", "<Esc>" }) do
    vim.keymap.set("n", tecla, function() responder(nil) end, { buffer = buf, nowait = true })
  end
  vim.api.nvim_create_autocmd("WinClosed", {
    pattern = tostring(win), once = true,
    callback = function() responder(nil) end,
  })
end
