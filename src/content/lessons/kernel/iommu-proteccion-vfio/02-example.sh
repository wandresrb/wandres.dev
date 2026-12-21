# ¿hay IOMMU activo? sus grupos aparecen en sysfs
ls /sys/kernel/iommu_groups/
# habilitarlo desde la linea de comandos del kernel:
#   intel_iommu=on      (Intel VT-d)
#   amd_iommu=on        (AMD-Vi)
