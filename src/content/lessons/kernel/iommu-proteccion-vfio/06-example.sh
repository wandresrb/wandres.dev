# ver qué dispositivos comparten grupo (todos se ceden juntos, o ninguno)
for d in /sys/kernel/iommu_groups/*/devices/*; do
	echo "grupo $(basename $(dirname $(dirname $d))): $(basename $d)"
done
