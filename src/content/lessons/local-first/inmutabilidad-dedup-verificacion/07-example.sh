# Las herramientas de copia de seguridad serias usan esta tecnica
restic backup /datos          # deduplica entre instantaneas y entre maquinas
borg create repo::hoy /datos  # mismo principio, distinta implementacion
