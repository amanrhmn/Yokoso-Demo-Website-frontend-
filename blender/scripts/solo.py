def solo(prefix):
    for o in S.objects:o.hide_set(not (o.parent or o).name.startswith(prefix))
def restore():
    for o in S.objects:o.hide_set(False)
