local nombres = { "carla", "ana", "beto" }
table.sort(nombres)                                  -- orden natural
table.sort(nombres, function(a, b) return a > b end) -- descendente
