npm install --save-dev @lhci/cli

# Ejecuta recoger, afirmar y subir con la configuracion del proyecto.
npx lhci autorun

# O por fases, util para depurar sin volver a medir.
npx lhci collect
npx lhci assert
npx lhci upload
