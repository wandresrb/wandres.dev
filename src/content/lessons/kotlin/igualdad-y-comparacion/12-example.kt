val a = java.math.BigDecimal("2.0")
val b = java.math.BigDecimal("2.00")
a == b            // false: la igualdad mira también la escala
a.compareTo(b)    // 0: el orden mira solo el valor
