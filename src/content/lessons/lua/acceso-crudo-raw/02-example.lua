rawget(t, k)        -- lee t[k] sin consultar __index;  t debe ser tabla
rawset(t, k, v)     -- escribe t[k] sin consultar __newindex; devuelve t
rawequal(a, b)      -- compara identidad sin consultar __eq; cualquier tipo
rawlen(v)           -- longitud sin consultar __len; tabla o cadena
