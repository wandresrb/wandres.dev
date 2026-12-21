git verify-pack -v .git/objects/pack/*.idx | grep 'chain length'
# chain length = 1: 39 objects

git cat-file --batch-all-objects \
  --batch-check='%(objecttype) %(objectsize) %(objectsize:disk) %(deltabase)' | grep blob
# blob 13974 18 33a3edd472cbf72982e64a649b0435816864087f
# blob 14037 18 8e50eefa8284175187f4c9e2eb82897597d0bf9b
