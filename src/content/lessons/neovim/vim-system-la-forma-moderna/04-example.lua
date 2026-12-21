vim.system({ 'cargo', 'build' }, { text = true }, function(obj)
  vim.schedule(function()
    if obj.code == 0 then
      vim.notify('build ok')
    else
      vim.notify(obj.stderr, vim.log.levels.ERROR)
    end
  end)
end)
