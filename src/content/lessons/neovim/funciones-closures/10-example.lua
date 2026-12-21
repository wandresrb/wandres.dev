local unpack = table.unpack or unpack   -- en el LuaJIT de Neovim es la global unpack
local function pack(...)                -- captura retornos SIN perder nil
  return { n = select("#", ...), ... }
end

local function cronometrar(fn, nombre)
  return function(...)
    local t0 = vim.uv.hrtime()
    local res = pack(fn(...))           -- res.n = cuantos retornos hubo de verdad
    vim.notify(("%s: %.2f ms"):format(nombre, (vim.uv.hrtime() - t0) / 1e6))
    return unpack(res, 1, res.n)        -- reexpande respetando nil intermedios
  end
end
