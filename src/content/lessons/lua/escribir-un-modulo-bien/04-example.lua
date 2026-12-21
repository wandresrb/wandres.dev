local par, impar                                    -- declaracion adelantada
function par(n)   return n == 0 or impar(n - 1) end
function impar(n) return n ~= 0 and par(n - 1) end
