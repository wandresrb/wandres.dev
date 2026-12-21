-- Traduccion en Lua del criterio de computesizes, con fines didacticos.
local function tamano_optimo(nums)     -- nums[i] = claves en (2^(i-1), 2^i]
  local optimo, na_optimo = 0, 0
  local acumulado = 0
  local twotoi = 1
  for i = 0, 31 do
    acumulado = acumulado + (nums[i] or 0)
    if acumulado == 0 then break end
    if acumulado > twotoi // 2 then    -- mas de la mitad ocupada
      optimo, na_optimo = twotoi, acumulado
    end
    twotoi = twotoi * 2
  end
  return optimo, na_optimo             -- tamano del vector y claves que caben
end
