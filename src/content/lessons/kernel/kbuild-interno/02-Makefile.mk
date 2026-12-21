obj-y  += central.o        # SIEMPRE dentro del kernel
obj-m  += extra.o          # como MÓDULO
obj-$(CONFIG_MI_DRIVER) += midriver.o   # según el .config (y/m/n)
