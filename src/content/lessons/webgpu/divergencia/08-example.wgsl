if (material == 0u) {
  color = difuso_simple();        // 20 operaciones
} else {
  color = pbr_completo();         // 200 operaciones y 4 lecturas de textura
}
