cd /tmp/almacen
cat .git/refs/heads/main
# 97bf1bbf20ac502e1a6d57162e29342ab3e34130

# La forma correcta de listarlas todas, con formato estable
git show-ref
git for-each-ref --format='%(refname) %(objecttype) %(objectname)'
