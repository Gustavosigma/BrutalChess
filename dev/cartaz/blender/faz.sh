#!/bin/sh
# Refaz a cena da mesinha: PY = Python com bpy, numpy, scipy, pillow, opencv e OpenEXR. Uso: PY=python3 sh faz.sh
# Depois, copiar as posições impressas para a tabela CZ de dev/index.full.html e rodar dev/split.py.
set -e;cd "$(dirname "$0")";T=/tmp/cen;mkdir -p $T;A="$(pwd)"
$PY noite.py;$PY rend.py $T/noite.blend $T/a.exr 1584 40;$PY rend.py $T/noite.blend $T/b.exr 1584 40 GATO_,wQ
$PY acab.py $T/a.exr $T/a.png;$PY acab.py $T/b.exr $T/b.png;$PY "$A/camadas.py" noite $T/a.exr $T/a.png $T/b.png gato=901 dama=902
