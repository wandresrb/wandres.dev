val p = 1..9 step 3
println(p.last)     // 7, no 9: la progresión es 1, 4, 7
println(p.isEmpty()) // false
println((5..1).isEmpty()) // true: un rango descendente sin downTo está vacío
