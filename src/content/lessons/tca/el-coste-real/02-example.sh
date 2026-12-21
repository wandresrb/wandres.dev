# Cazar las expresiones y funciones que se comen el presupuesto
swift build -Xswiftc -warn-long-expression-type-checking=150 \
            -Xswiftc -warn-long-function-bodies=150

# Ver el coste de expandir macros por separado
swift build -Xswiftc -stats-output-dir -Xswiftc /tmp/stats
