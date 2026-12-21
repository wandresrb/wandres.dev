# El driver heredado en C sigue ahi, intacto y mantenido.
obj-$(CONFIG_GPU_HEREDADA) += gpu_heredada.o
# El driver nuevo, en Rust, convive en el mismo arbol.
obj-$(CONFIG_GPU_NUEVA)    += gpu_nueva.o
