:args src/**/*.lua        " define la lista: solo estos
:args                     " enséñamela, con [corchetes] en el actual
:argadd tests/util.lua    " añade uno
:argdelete README.md      " quita uno
:next  :prev              " moverse por ella
:first :last
:argdo %s/viejo/nuevo/ge | update
