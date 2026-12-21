local cfg = { ui = { border = "rounded" }, hosts = { "a", "b" } }

print(vim.tbl_get(cfg, "ui", "border"))   --> rounded, y nil si falta un tramo
print(vim.tbl_count(cfg))                 --> 2, cuenta claves de cualquier tipo
print(vim.tbl_contains(cfg.hosts, "b"))   --> true

local largos = vim.tbl_map(function(h) return h .. ".local" end, cfg.hosts)
local copia  = vim.deepcopy(cfg)          -- copia recursiva, no comparte tablas
