# audita el paquete en el directorio actual
npx publint

# audita el tarball exacto que se publicaria
npm pack && npx publint ./acme-core-2.1.0.tgz
