local uv = vim.uv

local function debounce(ms, fn)
  local timer = uv.new_timer()
  local envuelto = function(...)
    local args = { ... }
    timer:stop()
    timer:start(ms, 0, function()
      vim.schedule(function() fn(unpack(args)) end)
    end)
  end
  return envuelto, timer
end
