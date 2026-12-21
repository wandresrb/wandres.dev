# desmapear estricto: cada unmap purga la IOTLB al instante (mas seguro, mas lento)
#   iommu.strict=1
# modo diferido: se agrupan las purgas (mas rapido, ventana breve de mapeo obsoleto)
#   iommu.strict=0
# passthrough: mapa identidad, sin proteccion, maximo rendimiento
#   iommu.passthrough=1   (equivale a iommu=pt)
