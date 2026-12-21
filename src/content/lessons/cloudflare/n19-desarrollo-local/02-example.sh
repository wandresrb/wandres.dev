# arranca el runtime local con tu base D1 respaldada en disco
wrangler dev

# empezar de cero: borra el estado local y vuelve a aplicar esquema y datos
rm -rf .wrangler/state
