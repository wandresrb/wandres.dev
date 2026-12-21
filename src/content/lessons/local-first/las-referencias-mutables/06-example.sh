cat .git/HEAD
# ref: refs/heads/main

git symbolic-ref HEAD
# refs/heads/main

git rev-parse --symbolic-full-name HEAD   # el nombre al que apunta
git rev-parse HEAD                        # el identificador final
