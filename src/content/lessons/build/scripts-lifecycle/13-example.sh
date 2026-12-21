pnpm -r run build              # todos los paquetes, en orden topologico
pnpm --filter web... build     # el paquete web y todo lo que necesita
pnpm --filter ...ui build      # ui y todo lo que depende de ui
pnpm --filter "./apps/*" test  # por patron de ruta
