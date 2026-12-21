local uv = vim.uv

uv.fs_open("/tmp/datos.txt", "r", 438, function(err, fd)
  if err then return end
  uv.fs_fstat(fd, function(err2, stat)
    if err2 then return uv.fs_close(fd, function() end) end
    uv.fs_read(fd, stat.size, 0, function(err3, datos)
      uv.fs_close(fd, function() end)
      if err3 then return end
      vim.schedule(function() vim.notify(#datos .. " bytes") end)
    end)
  end)
end)
