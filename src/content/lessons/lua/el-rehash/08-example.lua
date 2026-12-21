local t = table.create(0, 1024)
for i = 1, 1000 do t["clave" .. i] = i end
-- La dispersion tiene 1024 nodos ocupados.

for i = 1, 1000 do t["clave" .. i] = nil end
-- Sigue teniendo 1024 nodos reservados y 1000 claves muertas
-- que mantienen vivas sus cadenas. No se ha liberado nada.

t.disparador = true
-- ESTA insercion encuentra la dispersion llena de claves muertas,
-- convoca al rehash, cuenta una sola entrada viva y reserva
-- una dispersion minima. Aqui, y solo aqui, baja la memoria.
