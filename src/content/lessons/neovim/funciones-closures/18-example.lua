local ok, err = xpcall(arriesgado, debug.traceback, arg1, arg2)
if not ok then vim.schedule(function() vim.notify(err, vim.log.levels.ERROR) end) end
