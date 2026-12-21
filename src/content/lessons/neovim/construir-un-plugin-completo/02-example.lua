-- lua/pico/config.lua
local C = {}
C.defaults = {
  dir = vim.fs.joinpath(vim.fn.stdpath("data"), "pico"),
  ancho = 0.6, alto = 0.6, borde = "rounded",
  filetype = "markdown", cerrar_con = "q",
  raiz = { ".git", "package.json", "Cargo.toml" },
}

function C.resolver(opts)
  local o = vim.tbl_deep_extend("force", vim.deepcopy(C.defaults), opts or {})
  vim.validate("dir", o.dir, "string")
  vim.validate("raiz", o.raiz, "table")
  vim.validate("ancho", o.ancho, function(v) return type(v) == "number" and v > 0 and v <= 1 end,
    "fraccion de la pantalla entre 0 y 1")
  return o
end

-- Identidad de la nota: la raiz del proyecto, o el directorio actual si no hay marcador
function C.ruta_nota(o)
  local marcador = vim.fs.find(o.raiz, { upward = true, path = vim.fn.getcwd() })[1]
  local raiz = marcador and vim.fs.dirname(marcador) or vim.fn.getcwd()
  local nombre = raiz:gsub("[/\\:]", "%%") .. ".md"     -- ruta aplanada, nombre unico
  return vim.fs.joinpath(o.dir, nombre)
end
return C
