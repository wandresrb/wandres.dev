# leer un hilo concreto por su Message-Id
b4 mbox 20260714-midriver-fix@correo.org

# lei: buscar y seguir temas sin suscribirte a la lista entera
lei q -I https://lore.kernel.org/all/ -o ~/mail/uaf \
  --threads 'dfn:drivers/misc/ AND s:leak'
lei up ~/mail/uaf          # actualiza esa consulta guardada
