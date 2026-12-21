# Leer el artefacto directamente para confirmar una hipotesis
grep -r "miFuncionCritica" dist/     # sigue en el bundle o la borro el tree shaking
grep -r "import.meta.env" dist/      # quedo algun token sin sustituir por define
