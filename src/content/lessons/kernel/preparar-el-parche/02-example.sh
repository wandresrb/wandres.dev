# parte de una rama limpia sobre el árbol correcto del subsistema
git switch -c fix-uaf-en-midriver v6.12

# haz UN cambio lógico, compílalo y pásalo por las herramientas
$EDITOR drivers/misc/midriver.c

# registra exactamente lo que quieres, trozo a trozo
git add -p drivers/misc/midriver.c
git diff --cached           # lee tu propio parche antes que nadie
