# publica una prerelease sin tocar a los usuarios estables
npm version 3.0.0-beta.1
npm publish --tag next

# inspecciona y mueve punteros despues
npm dist-tag ls @acme/ui
npm dist-tag add @acme/ui@3.0.0 latest
npm dist-tag rm @acme/ui next

# instala una linea concreta de forma deliberada
npm install @acme/ui@next
