git clone --depth 1 https://github.com/swiftlang/swift.git
cd swift

# Donde se define algo, sin indice ni servidor de lenguaje
rg --type swift 'func append' stdlib/public/core/

# Que diagnostico exacto produce una situacion: el test lo dice
rg -n 'error: .*actor-isolated' test/Concurrency/ | head

# Que atributos internos usa un archivo, para saber cuanto vas a sufrir
rg -o '@_[a-zA-Z]+' stdlib/public/core/Array.swift | sort -u
