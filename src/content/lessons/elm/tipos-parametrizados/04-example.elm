-- Solo hay una funcion posible con esta firma, y es la identidad
misterio : a -> a

-- Con esta hay exactamente dos: devolver siempre el primero
-- o devolver siempre el segundo
eleccion : a -> a -> a

-- Y esta es imposible de escribir sin trampas: de donde sacarias un b
imposible : a -> b
