pip install b4

b4 prep -n midriver-fix -f v6.12   # rama temática nueva
# ... haces tus commits firmados ...
b4 prep --edit-cover                # editas la carta de presentación
b4 prep --auto-to-cc                # rellena To/Cc con get_maintainer
b4 send                             # envía la serie completa, bien formada
