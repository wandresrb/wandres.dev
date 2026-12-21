turbo run build --filter=@acme/web         # un paquete por nombre
turbo run test --filter=./apps/*           # por ubicacion en disco
turbo run lint --filter=!@acme/legacy      # negacion: todo menos uno
turbo run build --filter=@acme/web...       # web y sus dependencias
turbo run test --filter=...@acme/ui         # ui y sus dependientes
