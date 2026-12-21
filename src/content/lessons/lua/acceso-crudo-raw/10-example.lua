__index    = function(t, k) return rawget(t, k)       end
__newindex = function(t, k, v)     rawset(t, k, v)    end
__eq       = function(a, b) return rawequal(a, b)     end
__len      = function(t)    return rawlen(t)          end
