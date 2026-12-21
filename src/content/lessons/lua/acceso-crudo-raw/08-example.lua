__index    = function(t, k) return t[k]          end  -- bucle
__newindex = function(t, k, v)     t[k] = v      end  -- bucle
__eq       = function(a, b) return a == b        end  -- bucle
__len      = function(t)    return #t            end  -- bucle
__tostring = function(t)    return tostring(t)   end  -- bucle
