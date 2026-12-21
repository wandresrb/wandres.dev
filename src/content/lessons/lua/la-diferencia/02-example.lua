-- lo que se escribe en otros lenguajes  ->  lo que se escribe en Lua
-- \d+                                       %d+
-- \s*                                       %s*
-- \w+                                       %w+   (ojo: sin guion bajo)
-- [^abc]                                    [^abc]   (identico)
-- \.                                        %.
-- bandera de caja insensible                no existe
print(("v1.20.3"):match("%d+%.%d+%.%d+"))    --> 1.20.3
