#!/bin/sh
# prévia rápida: sh ver.sh cena [escondidos] [fachos]
cd "$(dirname "$0")";P=${PY:-/tmp/bl/bin/python};$P $1.py 2>&1 | grep -E "Error|line [0-9]|PT ";$P rend.py /tmp/cen/$1.blend /tmp/cen/v_$1.exr 1200 ${4:-20} $2 2>&1 | grep -E "render [0-9]|Error";$P acab.py /tmp/cen/v_$1.exr /tmp/cen/v_$1.png "${3:-[]}"
