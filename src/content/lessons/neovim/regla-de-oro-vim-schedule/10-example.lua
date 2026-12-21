local function avisar(msg)
  if vim.in_fast_event() then
    vim.schedule(function() vim.notify(msg) end)
  else
    vim.notify(msg)
  end
end
