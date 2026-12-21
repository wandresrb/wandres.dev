git commit -s --amend                 # rehacer el último commit y su mensaje
git rebase -i v6.12                    # reordenar, fundir (squash) o partir (edit)
git rebase -i --exec 'make -j$(nproc)' v6.12   # compila CADA commit de la serie
git format-patch --base=v6.12 -o out/ v6.12    # añade la línea base-commit:
