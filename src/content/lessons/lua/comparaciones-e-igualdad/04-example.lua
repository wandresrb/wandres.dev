local grande = math.maxinteger            -- 2^63 - 1
local flotante = 2.0^63                   -- exactamente 2^63
print(grande == flotante)                 --> false    correcto
print(grande < flotante)                  --> true     correcto
print(grande + 0.0 == flotante)           --> true     aqui si perdiste bits
