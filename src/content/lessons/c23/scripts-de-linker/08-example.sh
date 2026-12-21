readelf -l imagen.elf                      # compara VirtAddr con PhysAddr por segmento
objcopy -O binary imagen.elf imagen.bin    # la imagen plana que se graba, ordenada por LMA
size -A imagen.elf                         # cuanto ocupa cada seccion de salida
