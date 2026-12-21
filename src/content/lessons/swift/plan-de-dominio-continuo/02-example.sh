mkdir -p ~/lab/2026-w31 && cd ~/lab/2026-w31
swift package init --type executable --name Pregunta
# dos variantes en el mismo fichero, una sola diferencia entre ellas
swiftc -emit-sil -O Sources/Pregunta/main.swift | swift demangle > sil.txt
