git commit -s                        # -s añade tu Signed-off-by (nivel 56.4)

git format-patch -1                  # un commit -> 0001-....patch
git format-patch v6.12               # toda tu rama desde ese punto
git format-patch -1 -v2              # marca el asunto como [PATCH v2]
git format-patch --cover-letter -o out/ v6.12   # serie con carta 0000
