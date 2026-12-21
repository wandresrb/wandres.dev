local reservadas = {
  ["and"] = true, ["break"] = true, ["do"] = true, ["else"] = true,
  ["end"] = true, ["for"] = true, ["function"] = true, ["if"] = true,
  ["local"] = true, ["nil"] = true, ["not"] = true, ["or"] = true,
  ["return"] = true, ["then"] = true, ["while"] = true,
}

local function es_nombre(k)
  return type(k) == "string"
     and string.match(k, "^[%a_][%w_]*$") ~= nil
     and not reservadas[k]
end

local function serializar(v)
  local t = type(v)
  if t ~= "table" then return string.format("%q", v) end

  local piezas, n = { "{" }, #v
  for i = 1, n do
    piezas[#piezas + 1] = serializar(v[i]) .. ","
  end
  for k, x in pairs(v) do
    if not (math.type(k) == "integer" and k >= 1 and k <= n) then
      local clave = es_nombre(k) and (k .. "=") or ("[" .. serializar(k) .. "]=")
      piezas[#piezas + 1] = clave .. serializar(x) .. ","
    end
  end
  piezas[#piezas + 1] = "}"
  return table.concat(piezas)
end
