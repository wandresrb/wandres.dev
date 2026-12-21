# El primer paso ante cualquier fallo gráfico en Linux: desactivar la
# aceleración y ver si el problema desaparece. Si desaparece, ya sabes
# de qué familia es, aunque todavía no sepas la causa exacta.
WEBKIT_DISABLE_DMABUF_RENDERER=1 ./tu-aplicacion

# Si el problema persiste, es de tu interfaz y no del renderizador.
