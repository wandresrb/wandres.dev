# el modo estricto encuentra más de lo que exige el mínimo
scripts/checkpatch.pl --strict --file drivers/staging/*/*.c

# los analizadores señalan bugs reales por arreglar
make C=1 drivers/misc/          # sparse
make CHECK=smatch C=1 drivers/misc/

# busca patrones a corregir con coccinelle
make coccicheck MODE=report
