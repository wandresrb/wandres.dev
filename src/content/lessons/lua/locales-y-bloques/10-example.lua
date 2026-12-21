local es_par, es_impar               -- declaracion adelantada

function es_par (n)  return n == 0 or es_impar(n - 1) end
function es_impar (n) return n ~= 0 and es_par(n - 1) end
