-- una sola estructura haciendo cinco papeles distintos
local secuencia = { 10, 20, 30 }                 -- array
local diccionario = { host = "localhost" }        -- registro
local objeto = setmetatable({}, { __index = {} }) -- objeto
local M = {}                                      -- modulo
_G.variable_global = 1                            -- espacio de nombres global
