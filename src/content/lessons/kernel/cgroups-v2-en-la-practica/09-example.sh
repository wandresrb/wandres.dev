# ...y systemd, que hace lo mismo con una sola orden
systemd-run --scope -p CPUQuota=200% -p MemoryMax=512M -p IOWeight=200 \
	./mi_carga
# CPUQuota=200% se convierte en cpu.max "200000 100000"; MemoryMax en memory.max
