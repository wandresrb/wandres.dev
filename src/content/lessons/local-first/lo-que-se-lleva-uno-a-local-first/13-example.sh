# La desproporcion que hay que perseguir, medida en un repositorio real
git clone --bare https://github.com/git/git /tmp/git-espejo
cd /tmp/git-espejo
git cat-file --batch-all-objects --batch-check='%(objectname)' | wc -l
git for-each-ref --format='%(refname)' | wc -l
git count-objects -vH
