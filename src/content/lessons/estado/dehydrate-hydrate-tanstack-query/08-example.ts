// El umbral se declara por consulta segun lo que cada dato tolera
useQuery({ queryKey: ['articulo', id], queryFn: traer, staleTime: 300_000 })
useQuery({ queryKey: ['saldo'], queryFn: traer, staleTime: 0 })
