// La forma canonica de una funcion de la capa de API, reducida a su esqueleto
void nvim_buf_set_lines(uint64_t channel_id, Buffer buffer,
                        Integer start, Integer end, Boolean strict_indexing,
                        ArrayOf(String) replacement, Arena *arena, Error *err)
{
  buf_T *buf = find_buffer_by_handle(buffer, err);   // 1. resolver el asa
  if (!buf) { return; }                              // 2. salir por el objeto de error
  // 3. normalizar indices y validar el rango contra el tamanio real
  // 4. mutar el almacenamiento: ml_replace, ml_append, ml_delete
  // 5. propagar: extmark_splice, changed_lines, deleted_lines
}
