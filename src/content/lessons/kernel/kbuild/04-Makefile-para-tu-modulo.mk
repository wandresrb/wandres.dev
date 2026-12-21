obj-m += mimodulo.o        # dile a Kbuild que construya mimodulo.ko

# KDIR apunta a los headers del kernel en ejecución
KDIR := /lib/modules/$(shell uname -r)/build

all:
	$(MAKE) -C $(KDIR) M=$(PWD) modules   # compila usando el Kbuild del kernel

clean:
	$(MAKE) -C $(KDIR) M=$(PWD) clean
