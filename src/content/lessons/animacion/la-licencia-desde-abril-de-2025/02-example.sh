# 1. Elimina la configuracion del registro privado.
rm .npmrc          # o borra solo la linea de npm.greensock.com

# 2. Reinstala desde el registro publico.
npm uninstall gsap
npm install gsap

# 3. Comprueba la version. Los plugins estan en el paquete
#    publico a partir de la 3.13; hoy la rama activa es la 3.15.
npm ls gsap
