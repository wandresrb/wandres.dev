-- reemplazar: las lineas 1 y 2 se convierten en una sola
api.nvim_buf_set_lines(buf, 0, 2, false, { "cabecera unificada" })

-- insertar: rango vacio, no se borra nada
api.nvim_buf_set_lines(buf, 3, 3, false, { "linea nueva" })

-- borrar: reemplazo vacio
api.nvim_buf_set_lines(buf, 3, 5, false, {})

-- anadir al final sin conocer el tamano
api.nvim_buf_set_lines(buf, -1, -1, false, { "ultima" })

-- vaciar por completo
api.nvim_buf_set_lines(buf, 0, -1, false, {})
