git tag -a v1 -m "primera version publicada"

# La etiqueta ligera solo crea una referencia y no crea objeto
git tag v1-ligera

git cat-file -t $(git rev-parse v1)          # tag
git cat-file -p $(git rev-parse v1)
git for-each-ref --format='%(refname) %(objecttype) %(objectname)'
