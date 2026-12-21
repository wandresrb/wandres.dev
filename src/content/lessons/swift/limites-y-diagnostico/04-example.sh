# Localizar los culpables reales, no los sospechosos habituales
swiftc -Xfrontend -warn-long-expression-type-checking=200 \
       -Xfrontend -warn-long-function-bodies=200 Archivo.swift
