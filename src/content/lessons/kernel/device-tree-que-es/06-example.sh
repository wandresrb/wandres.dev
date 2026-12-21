# compilar la fuente legible a un blob binario que el kernel entiende
dtc -I dts -O dtb -o acme-board.dtb acme-board.dts

# el proceso inverso: descompilar un blob para inspeccionarlo
dtc -I dtb -O dts acme-board.dtb
