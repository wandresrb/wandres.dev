local defaults = { ventana = { ancho = 0.6, alto = 0.6 }, lenguajes = { "lua", "c" } }
local usuario  = { ventana = { ancho = 0.9 },             lenguajes = { "rust" } }

vim.tbl_deep_extend("force", defaults, usuario)
-- ventana   = { ancho = 0.9, alto = 0.6 }   <- mezcla hoja a hoja, como se espera
-- lenguajes = { "rust" }                    <- SUSTITUCION TOTAL, casi nunca lo esperado
