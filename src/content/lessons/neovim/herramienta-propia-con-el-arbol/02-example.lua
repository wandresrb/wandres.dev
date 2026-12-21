-- Compilada una sola vez al cargar el modulo, no en cada llamada
local QUERY = [[
  (function_declaration) @funcion
  [(if_statement) (elseif_statement) (while_statement) (for_statement)] @rama
  (binary_expression operator: ["and" "or"]) @rama
]]

local cache = {}
local function query_de(lang)
  if cache[lang] == nil then
    local ok, q = pcall(vim.treesitter.query.parse, lang, QUERY)
    cache[lang] = ok and q or false
  end
  return cache[lang] or nil
end
