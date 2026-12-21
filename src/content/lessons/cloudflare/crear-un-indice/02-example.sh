# el nombre admite hasta 64 bytes y debe ser unico en la cuenta
npx wrangler vectorize create guia-docs --dimensions=768 --metric=cosine

# comprobar que existe y con que configuracion quedo
npx wrangler vectorize get guia-docs
npx wrangler vectorize info guia-docs
