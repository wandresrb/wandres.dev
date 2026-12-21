# habilita el filtrado sobre una propiedad concreta
npx wrangler vectorize create-metadata-index guia-docs --property-name=idioma --type=string
npx wrangler vectorize create-metadata-index guia-docs --property-name=actualizado_en --type=number

# comprobar cuales hay declarados
npx wrangler vectorize list-metadata-index guia-docs
