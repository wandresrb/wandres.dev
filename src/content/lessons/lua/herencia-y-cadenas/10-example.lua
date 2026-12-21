local function aplanar(hija, ...)
  for _, padre in ipairs({ ... }) do
    for k, v in pairs(padre) do
      if rawget(hija, k) == nil then rawset(hija, k, v) end
    end
  end
  hija.__index = hija
  return hija
end
