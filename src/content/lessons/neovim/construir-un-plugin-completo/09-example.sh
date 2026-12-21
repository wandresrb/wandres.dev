nvim --headless --clean -u repro.lua -c "checkhealth pico" -c "qa!"   # salud
nvim --headless -c "helptags doc/" -c q                               # indice de ayuda
git tag -a v1.0.0 -m "primera version estable" && git push --tags     # version fijable
