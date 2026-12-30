Peças e tabuleiros em 3D, renderizados com o Blender como módulo (`pip install bpy scipy scikit-image pillow`, Python 3.13).

- `geo.py` formas (tornos, cavalo esculpido em relevo), `mats.py` materiais e a lista `SETS`, `rend.py` luz e câmera.
- `python set.py <conjunto> 288 40` grava as 12 peças em /tmp/pecas3d/out; `python tab.py <tabuleiro> 1024 20` grava o tabuleiro.
- `python monta.py /tmp/pecas3d/out /tmp/pecas3d <repo>` escreve `pieces/*.json` e `boards/*.jpg`; `python mini.py <repo>` faz as miniaturas das combinações.
- Conferir: `node tests/personalizar/pecas3d.js` (PC=1 para janela de computador).
