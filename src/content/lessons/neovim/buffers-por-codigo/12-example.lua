-- sustituir las columnas 4 a 8 de la segunda linea (la 9 es exclusiva)
api.nvim_buf_set_text(buf, 1, 4, 1, 9, { "nuevo" })

-- insertar en un punto: las cuatro coordenadas iguales
api.nvim_buf_set_text(buf, 0, 0, 0, 0, { "prefijo " })
