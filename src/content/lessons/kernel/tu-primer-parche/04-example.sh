# comentarios que confiesan deuda técnica
git grep -n -E 'FIXME|TODO|XXX' drivers/misc/

# los avisos de las herramientas son bugs esperando dueño
scripts/checkpatch.pl --strict --file drivers/misc/midriver.c
make coccicheck MODE=report M=drivers/misc/
